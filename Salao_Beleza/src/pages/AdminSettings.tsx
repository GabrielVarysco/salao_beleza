import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";

const AdminSettings = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [staffMembers, setStaffMembers] = useState<any[]>([]);
  const [role, setRole] = useState<"admin" | "staff" | null>(null);
  const [loading, setLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [addEmail, setAddEmail] = useState("");
  const [addRole, setAddRole] = useState<"admin" | "staff">("staff");
  const [editRole, setEditRole] = useState<"admin" | "staff">("staff");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = async () => {
    if (!user || !user.id) return;
    setLoading(true);
    // Buscar papel do usuário
    const { data: staffData, error: staffError } = await supabase
      .from("admin_staffs")
      .select("papel")
      .eq("id", user.id)
      .single();
    if (staffError) {
      setLoading(false);
      return;
    }
    const papel = staffData?.papel;
    setRole(papel);
    let query = supabase
      .from("admin_staffs")
      .select(`id, papel`);
    if (papel === "staff" && user.id) {
      query = query.eq("id", user.id);
    }
    const { data: staffList, error: staffListError } = await query;
    // Buscar perfis dos staff members
    const staffIds = (staffList || []).map((s: any) => s.id);
    let profilesMap: Record<string, any> = {};
    if (staffIds.length > 0) {
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", staffIds);
      profilesMap = (profilesData || []).reduce((acc: any, p: any) => {
        acc[p.id] = p;
        return acc;
      }, {});
    }
    // Unir dados
    const staffWithProfiles = (staffList || []).map((s: any) => ({
      ...s,
      profile: profilesMap[s.id] || null
    }));
    setStaffMembers(staffWithProfiles);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    // Buscar usuário pelo email
    const { data: userData } = await supabase
      .from("users_public")
      .select("id")
      .eq("email", addEmail)
      .single();
    if (!userData?.id) {
      setActionLoading(false);
      alert("Usuário não encontrado!");
      return;
    }
    // Inserir na tabela admin_staffs
    await supabase.from("admin_staffs").upsert({ id: userData.id, papel: addRole });
    setActionLoading(false);
    setAddDialogOpen(false);
    setAddEmail("");
    setAddRole("staff");
    fetchData();
  };
  const handleEditStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    await supabase.from("admin_staffs").update({ papel: editRole }).eq("id", selectedMember.id);
    setActionLoading(false);
    setEditDialogOpen(false);
    setSelectedMember(null);
    fetchData();
  };
  const handleRemoveStaff = async () => {
    setActionLoading(true);
    await supabase.from("admin_staffs").delete().eq("id", selectedMember.id);
    setActionLoading(false);
    setRemoveDialogOpen(false);
    setSelectedMember(null);
    fetchData();
  };

  if (loading) return <div>Carregando...</div>;

  return (
    <div className="flex min-h-screen bg-secondary/20 bg-[#fbf7f9]">
      <AdminSidebar />
      <div className="flex-1 p-6 overflow-auto">
        <div className="space-y-6">
          <h2 className="text-3xl font-semibold text-[#824A6D]">Configurações</h2>
          <Tabs defaultValue="staff">
            <TabsList className="mb-4">
              <TabsTrigger value="staff" className="bg-[#FFF]">Staff</TabsTrigger>
            </TabsList>
            <TabsContent value="staff" className="mt-0 bg-[#FFF]">
              <Card>
                <form onSubmit={handleSubmit}>
                  <CardHeader>
                    <CardTitle className="text-2xl font-semibold text-[#60255d]">Gestão de Funcionários</CardTitle>
                    <CardDescription className="text-[#60255d] mb-7">
                      Gerencie as contas e permissões da equipe do seu salão.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-[#60255d]">Membros da Staff</h3>
                      <Button variant="outline" className="border-[#eedde7] bg-[#fbf7f9] text-[#60255d]" onClick={() => setAddDialogOpen(true)}>Adicione um Membro</Button>
                    </div>
                    <div className="border rounded-md divide-y border-[#eedde7]">
                      {staffMembers.map((member, idx) => (
                        <div className="border-[#eedde7] p-4" key={member.id}>
                          <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-[#824A6D] bg-[#fbf7f9]">
                                <span className="font-medium text-primary">
                                  {member.profile?.display_name
                                    ? member.profile.display_name
                                        .split(" ")
                                        .map((n: string) => n[0])
                                        .join("")
                                        .toUpperCase()
                                    : "??"}
                                </span>
                              </div>
                              <div>
                                <h4 className="font-medium text-[#412537]">{member.profile?.display_name || member.id}</h4>
                              </div>
                            </div>
                            <div className="space-x-2">
                              <Button className="text-[#412537]" variant="ghost" size="sm" onClick={() => { setSelectedMember(member); setEditRole(member.papel === "admin" ? "staff" : "admin"); setEditDialogOpen(true); }}>Editar</Button>
                              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700" onClick={() => { setSelectedMember(member); setRemoveDialogOpen(true); }}>Remover</Button>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center gap-4">
                            <Badge className="bg-[#C85691] text-[#FFF]">{member.papel === "admin" ? "Admin" : "Staff"}</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </form>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      {/* Dialog para adicionar staff */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="bg-white text-gray-900">
          <DialogHeader>
            <DialogTitle className="text-2xl text-[#412537]">Adicionar Staff/Admin</DialogTitle>
            <DialogDescription className="text-[#824A6D]">Informe o email e a permissão do usuário.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddStaff} className="space-y-4">
            <Input
              className=""
              type="email"
              placeholder="Email do usuário"
              value={addEmail}
              onChange={e => setAddEmail(e.target.value)}
              required
            />
            <select
              className="w-full border rounded p-2 cursor-pointer"
              value={addRole}
              onChange={e => setAddRole(e.target.value as "admin" | "staff")}
            >
              <option className="cursor-pointer border border-[#eedde7] rounded hover:bg-[#f5d6e6]" value="staff">Staff</option>
              <option value="admin" className="cursor-pointer border border-[#eedde7] rounded hover:bg-[#f5d6e6]">Admin</option>
            </select>
            <DialogFooter>
              <Button type="button" variant="outline" className="bg-[#FFF] hover:bg-[#f5d6e6] border-[#f5d6e6]" onClick={() => setAddDialogOpen(false)} disabled={actionLoading}>Cancelar</Button>
              <Button type="submit" className="bg-[#C85691] text-[#FFF] hover:bg-[#C85691]/90" disabled={actionLoading}>Adicionar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* Dialog para editar staff */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="bg-white text-gray-900">
          <DialogHeader>
            <DialogTitle className="text-2xl text-[#412537]">Editar Permissão</DialogTitle>
            <DialogDescription className="text-[#824A6D]">Altere a permissão do usuário.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditStaff} className="space-y-4 text-[#412537]">
            <div className="font-medium mb-2">{selectedMember?.profile?.display_name || selectedMember?.id}</div>
            <select
              className="w-full border rounded p-2 cursor-pointer border border-[#eedde7] rounded"
              value={editRole}
              onChange={e => setEditRole(e.target.value as "admin" | "staff")}
            >
              {selectedMember?.papel === "admin" && <option value="staff" >Staff</option>}
              {selectedMember?.papel === "staff" && <option value="admin">Admin</option>}
            </select>
            <DialogFooter>
              <Button type="button" className="bg-[#FFF] hover:bg-[#f5d6e6] border-[#f5d6e6]" variant="outline" onClick={() => setEditDialogOpen(false)} disabled={actionLoading}>Cancelar</Button>
              <Button type="submit" className="bg-[#C85691] text-[#FFF] hover:bg-[#C85691]/90" disabled={actionLoading}>Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {/* Dialog para remover staff */}
      <Dialog open={removeDialogOpen} onOpenChange={setRemoveDialogOpen}>
        <DialogContent className="bg-white text-gray-900">
          <DialogHeader>
            <DialogTitle className="text-2xl text-[#412537]">Remover Usuário</DialogTitle>
            <DialogDescription className="text-[#824A6D]">Tem certeza que deseja remover este usuário da equipe?</DialogDescription>
          </DialogHeader>
          <div className="font-medium mb-2 text-[#412537]">{selectedMember?.profile?.display_name || selectedMember?.id}</div>
          <DialogFooter>
            <Button type="button" variant="outline" className="bg-[#FFF] hover:bg-[#f5d6e6] border-[#f5d6e6]" onClick={() => setRemoveDialogOpen(false)} disabled={actionLoading}>Cancelar</Button>
            <Button type="button" className="text-[#FFF] bg-red-600 hover:bg-red-700" onClick={handleRemoveStaff} disabled={actionLoading}>Remover</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSettings;