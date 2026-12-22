"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Users,
  Plus,
  Pencil,
  UserCheck,
  UserX,
  Loader2,
  ShieldCheck,
  HardHat,
  Hourglass,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { useAppStore } from "@/lib/store";
import { apiFetch } from "@/lib/api-client";
import { toast } from "sonner";

interface UserItem {
  id: string;
  email: string;
  name: string;
  role: string;
  active: boolean;
  accountStatus?: string;
  googleId?: string | null;
  /** Safe boolean from the API — a password (securely hashed) is stored for
      this account. The hash itself is never sent to the client. */
  passwordSet?: boolean;
  createdAt: string;
  _count: { pipelineInspections: number; approvedReports: number; auditLogs: number };
}

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrator",
  EMPLOYEE: "Employee",
  INSPECTOR: "Employee (legacy INSPECTOR)",
  APPROVER: "Administrator (legacy APPROVER)",
};

export function EmployeesView() {
  const { refreshKey, refresh } = useAppStore();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<UserItem | null>(null);
  const [form, setForm] = useState({
    email: "",
    name: "",
    role: "EMPLOYEE",
    active: true,
    password: "",
  });
  const [saving, setSaving] = useState(false);
  const [showFormPw, setShowFormPw] = useState(false);
  // Dedicated "Reset password" dialog — the secure admin-controlled reset.
  const [resetFor, setResetFor] = useState<UserItem | null>(null);
  const [resetPw, setResetPw] = useState("");
  const [resetPw2, setResetPw2] = useState("");
  const [showResetPw, setShowResetPw] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    apiFetch<{ items: UserItem[] }>("/api/users")
      .then((r) => setUsers(r.items))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load, refreshKey]);

  function openNew() {
    setEditing(null);
    setForm({ email: "", name: "", role: "EMPLOYEE", active: true, password: "" });
    setDialogOpen(true);
  }

  function openEdit(u: UserItem) {
    setEditing(u);
    setForm({
      email: u.email,
      name: u.name,
      role: u.role,
      active: u.active,
      password: "",
    });
    setDialogOpen(true);
  }

  async function save() {
    if (!form.email.trim() || !form.name.trim()) {
      toast.error("Email and name are required");
      return;
    }
    if (!editing && (!form.password || form.password.length < 6)) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    // On edit: an entered password must be valid — otherwise the API would
    // reject the whole save AFTER the admin believed it succeeded.
    if (editing && form.password && form.password.length < 6) {
      toast.error("New password must be at least 6 characters (or leave blank to keep the current password)");
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        email: form.email.trim(),
        name: form.name.trim(),
        role: form.role,
        active: form.active,
      };
      if (form.password) payload.password = form.password;
      if (editing) {
        await apiFetch(`/api/users/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success(`Updated ${form.email}`);
      } else {
        await apiFetch("/api/users", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success(`Created ${form.email}`);
      }
      setDialogOpen(false);
      refresh();
      load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message ?? "Save failed");
    } finally {
      setSaving(false);
    }
  }

  // Admin-controlled password reset: writes ONLY the password field — the
  // employee's name, email, role and status are untouched, and the API
  // stores a fresh bcrypt hash. Existing hashes are never cleared here.
  async function submitResetPassword() {
    if (!resetFor) return;
    if (resetPw.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (resetPw !== resetPw2) {
      toast.error("The two passwords do not match");
      return;
    }
    setResetBusy(true);
    try {
      await apiFetch(`/api/users/${resetFor.id}`, {
        method: "PUT",
        body: JSON.stringify({ password: resetPw }),
      });
      toast.success(`Password updated for ${resetFor.email} — the employee can sign in with the new password`);
      setResetFor(null);
      setResetPw("");
      setResetPw2("");
      setShowResetPw(false);
      refresh();
      load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message ?? "Password reset failed");
    } finally {
      setResetBusy(false);
    }
  }

  async function toggleActive(u: UserItem) {
    try {
      await apiFetch(`/api/users/${u.id}`, {
        method: "PUT",
        body: JSON.stringify({ active: !u.active }),
      });
      toast.success(`${u.active ? "Deactivated" : "Activated"} ${u.email}`);
      refresh();
      load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message ?? "Update failed");
    }
  }

  // Approve a self-registered account (PENDING → ACTIVE). Until approved,
  // the user cannot sign in at all — registration (Sign Up or the legacy
  // Google flow) never grants access on its own and never grants a role
  // above Employee.
  async function approveAccount(u: UserItem) {
    try {
      await apiFetch(`/api/users/${u.id}`, {
        method: "PUT",
        body: JSON.stringify({ accountStatus: "ACTIVE" }),
      });
      toast.success(`Approved ${u.email} — they can now sign in`);
      refresh();
      load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message ?? "Approval failed");
    }
  }

  // Status filter — the default view shows ACTIVE accounts only (client
  // request: after the demo-data cleanup the employee list must show the
  // two retained employees, not the deactivated demo records). "All" keeps
  // the soft-deleted accounts reachable for re-enabling.
  const [statusFilter, setStatusFilter] = useState<"active" | "all">("active");
  const visibleUsers = statusFilter === "active" ? users.filter((u) => u.active) : users;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Users className="h-6 w-6 text-amber-600" /> Employees
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage employee accounts and roles. Admins can approve reports; employees
            can create and submit them.
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" /> New User
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base">
              {statusFilter === "active" ? "Active Users" : "All Users"} ({visibleUsers.length})
            </CardTitle>
            <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1">
              <button
                type="button"
                onClick={() => setStatusFilter("active")}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${statusFilter === "active" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"}`}
              >
                Active
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${statusFilter === "all" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-700"}`}
              >
                All
              </button>
            </div>
          </div>
          <CardDescription>
            Click any row to edit. Active users can log in; inactive users are
            soft-deleted (their reports + audit history are preserved) — switch
            to "All" to re-enable them.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading && (
            <div className="flex items-center gap-2 p-8 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading users...
            </div>
          )}
          {!loading && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Password</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-center">Reports</TableHead>
                    <TableHead className="text-center">Approved</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleUsers.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {u.role === "ADMIN" || u.role === "APPROVER" ? (
                            <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
                          ) : (
                            <HardHat className="h-3.5 w-3.5 text-zinc-500" />
                          )}
                          <span className="text-sm font-medium">{u.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs font-mono">{u.email}</TableCell>
                      <TableCell>
                        {u.passwordSet === false ? (
                          <Badge variant="outline" className="border-amber-500 text-amber-700">
                            <KeyRound className="mr-1 h-3 w-3" /> Not set (Google)
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-emerald-600 text-emerald-700">
                            <KeyRound className="mr-1 h-3 w-3" /> Password Set
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            u.role === "ADMIN" || u.role === "APPROVER"
                              ? "border-amber-500 text-amber-700"
                              : "border-zinc-400 text-zinc-700"
                          }
                        >
                          {ROLE_LABEL[u.role] ?? u.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center tabular-nums">
                        {u._count.pipelineInspections}
                      </TableCell>
                      <TableCell className="text-center tabular-nums">
                        {u._count.approvedReports}
                      </TableCell>
                      <TableCell>
                        {u.active ? (
                          u.accountStatus === "PENDING" ? (
                            <Badge variant="outline" className="border-amber-500 text-amber-700">
                              <Hourglass className="mr-1 h-3 w-3" /> Pending approval
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-emerald-500 text-emerald-700">
                              <UserCheck className="mr-1 h-3 w-3" /> Active
                            </Badge>
                          )
                        ) : (
                          <Badge variant="outline" className="border-zinc-400 text-zinc-500">
                            <UserX className="mr-1 h-3 w-3" /> Inactive
                          </Badge>
                        )}
                        {u.googleId && (
                          <span className="mt-1 block text-[10px] text-muted-foreground">
                            via Google
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(u)}>
                            <Pencil className="h-3 w-3" />
                          </Button>
                          {u.active && u.accountStatus === "PENDING" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-amber-700"
                              title="Approve this registered account"
                              onClick={() => approveAccount(u)}
                            >
                              <UserCheck className="mr-1 h-3 w-3" /> Approve
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            title="Reset this employee's password (admin-controlled)"
                            onClick={() => {
                              setResetFor(u);
                              setResetPw("");
                              setResetPw2("");
                              setShowResetPw(false);
                            }}
                          >
                            <KeyRound className="mr-1 h-3 w-3" /> Reset password
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs"
                                title={u.active ? "Deactivate" : "Activate"}
                              >
                                {u.active ? "Deactivate" : "Activate"}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {u.active ? "Deactivate" : "Activate"} {u.email}?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {u.active
                                    ? "The user will be signed out and can't log in. Their reports + audit history are preserved."
                                    : "The user will be able to log in again."}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => toggleActive(u)}>
                                  Confirm
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit User" : "New User"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update user details. Leave password blank to keep current."
                : "Create a new employee or admin account."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm((f) => ({ ...f, role: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="EMPLOYEE">Employee (create + submit reports)</SelectItem>
                  <SelectItem value="ADMIN">Administrator (approve + manage employees)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              {editing ? (
                <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <KeyRound className="h-3.5 w-3.5" /> Password Set
                  </span>
                  <span className="mt-0.5 block text-emerald-700">
                    The current password is stored securely as a bcrypt hash and cannot be displayed.
                    Leave the field below blank to keep it — it is never erased when editing other details.
                  </span>
                </div>
              ) : null}
              <Label>
                {editing ? "Set NEW password (optional)" : "Password"}{" "}
                {editing && <span className="text-muted-foreground">(leave blank to keep current)</span>}
              </Label>
              <div className="relative">
                <Input
                  type={showFormPw ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder={editing ? "Enter only to change the password" : "At least 6 characters"}
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700"
                  title={showFormPw ? "Hide password" : "Show password"}
                  onClick={() => setShowFormPw((v) => !v)}
                >
                  {showFormPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={form.active}
                onCheckedChange={(v) => setForm((f) => ({ ...f, active: v }))}
              />
              <Label className="text-sm">Active (can log in)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {editing ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Admin-controlled password reset — writes ONLY the password. */}
      <Dialog open={resetFor !== null} onOpenChange={(v) => { if (!v) setResetFor(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
            <DialogDescription>
              Set a new password for <span className="font-mono">{resetFor?.email}</span>. The employee's
              name, email, role and reports are not changed. The password is stored as a secure bcrypt hash.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>New password (minimum 6 characters)</Label>
              <div className="relative">
                <Input
                  type={showResetPw ? "text" : "password"}
                  value={resetPw}
                  onChange={(e) => setResetPw(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700"
                  title={showResetPw ? "Hide password" : "Show password"}
                  onClick={() => setShowResetPw((v) => !v)}
                >
                  {showResetPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Confirm new password</Label>
              <Input
                type={showResetPw ? "text" : "password"}
                value={resetPw2}
                onChange={(e) => setResetPw2(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setResetFor(null)}>Cancel</Button>
            <Button onClick={submitResetPassword} disabled={resetBusy}>
              {resetBusy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
              Update password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
