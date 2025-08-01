import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Search } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { ptBR } from "date-fns/locale"
import React from "react";


type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
};

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 ">
      <div className="bg-white rounded-lg shadow-lg p-6 min-w-[320px] relative ">
        <button
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 "
          onClick={() => onOpenChange(false)}
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
}

// Subcomponentes para compatibilidade com seu uso atual
export function DialogContent({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
export function DialogHeader({ children }: { children: React.ReactNode }) {
  return <div className="mb-4">{children}</div>;
}
export function DialogTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-semibold ">{children}</h2>;
}
export function DialogFooter({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 flex justify-end gap-2 " >{children}</div>;
}


export function AdminAppointmentList() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [appointments, setAppointments] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [role, setRole] = useState<"admin" | "staff" | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedProfessional, setSelectedProfessional] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"concluir" | "cancelar" | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Função para buscar dados (extraída para ser reutilizada)
  const fetchData = async () => {
    if (!user || !user.id) return;
    // 1. Buscar papel do usuário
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
    // 2. Buscar agendamentos
    let agendamentoQuery = supabase.from("agendamentos").select("*");
    if (papel === "staff") {
      agendamentoQuery = agendamentoQuery.eq("staff_id", user.id);
    }
    const { data: agendamentos, error: agendamentoError } = await agendamentoQuery;
    if (agendamentoError) {
      setAppointments([]);
      setLoading(false);
      return;
    }
    // 3. Buscar todos os perfis necessários (clientes e staff)
    const clienteIds = agendamentos.map((a: any) => a.cliente_id);
    const staffIds = agendamentos.map((a: any) => a.staff_id);
    const uniqueProfileIds = Array.from(new Set([...clienteIds, ...staffIds].filter(Boolean)));
    const { data: perfis } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", uniqueProfileIds);
    // 4. Buscar todos os serviços necessários
    const servicoIds = agendamentos.map((a: any) => a.servico_id);
    const uniqueServicoIds = Array.from(new Set(servicoIds.filter(Boolean)));
    const { data: servicos } = await supabase
      .from("servicos")
      .select("id, nome")
      .in("id", uniqueServicoIds);
    // 5. Montar os dados finais
    const agendamentosComDados = agendamentos.map((a: any) => ({
      ...a,
      cliente: perfis?.find((p: any) => p.id === a.cliente_id),
      staff: perfis?.find((p: any) => p.id === a.staff_id),
      servico: servicos?.find((s: any) => s.id === a.servico_id),
    }));
    setAppointments(agendamentosComDados);
    setProfiles(perfis || []);
    setServices(servicos || []);
    setLoading(false);
  };

  useEffect(() => {
    if (!user || !user.id) return;
    setLoading(true);
    fetchData();
  }, [user]);

  // Lista de profissionais para o filtro (apenas admin vê)
  const professionalOptions = profiles.filter((p: any) => p.display_name);

  // Filter appointments based on selected date, status, and search query
  const filteredAppointments = appointments.filter(appointment => {
    if (role === "admin" && selectedProfessional !== "all") {
      if (appointment.staff?.id !== selectedProfessional) return false;
    }
    const apptDate = new Date(appointment.data_hora);
    const matchesDate = !selectedDate ||
      (apptDate.getDate() === selectedDate.getDate() &&
        apptDate.getMonth() === selectedDate.getMonth() &&
        apptDate.getFullYear() === selectedDate.getFullYear());

    const matchesStatus = statusFilter === "all" || appointment.status === statusFilter;

    const matchesSearch = !searchQuery ||
      (appointment.cliente?.display_name?.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (appointment.staff?.display_name?.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesDate && matchesStatus && matchesSearch;
  });

  // Badge para status
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "concluido":
        return <Badge className="bg-green-500 hover:bg-green-600">Concluído</Badge>;
      case "pendente":
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Pendente</Badge>;
      case "cancelado":
        return <Badge className="bg-red-500 hover:bg-red-600">Cancelado</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // Função para abrir o modal
  const handleActionClick = (type: "concluir" | "cancelar", appointment: any) => {
    setModalType(type);
    setSelectedAppointment(appointment);
    setModalOpen(true);
  };

  // Função para confirmar ação
  const handleConfirmAction = async () => {
    if (!selectedAppointment || !modalType) return;
    setActionLoading(true);
    const newStatus = modalType === "concluir" ? "concluido" : "cancelado";
    await supabase
      .from("agendamentos")
      .update({ status: newStatus })
      .eq("id", selectedAppointment.id);
    setActionLoading(false);
    setModalOpen(false);
    setSelectedAppointment(null);
    setModalType(null);
    setLoading(true);
    await fetchData();
  };

  if (loading) return <div>Carregando...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center ">
        <h2 className="text-2xl font-semibold">Agendamentos</h2>
        <div className="flex flex-wrap gap-2  items-center">
          {/* Filtro por profissional - só para admin */}
          {role === "admin" && (
            <Select value={selectedProfessional} onValueChange={setSelectedProfessional}>
              <SelectTrigger className="w-[220px] cursor-pointer focus:ring-0 border border-[#eedde7] focus:border-[#eedde7] focus:ring-2 focus:ring-[#C85691] bg-[#fbf7f9]">
                <SelectValue placeholder="Filtre por profissional bg-[#FFF] " />
              </SelectTrigger>
              <SelectContent className="bg-[#FFF] cursor-pointer border border-[#eedde7] ">
                <SelectItem className="bg-[#FFF] border-[#eedde7] cursor-pointer hover:bg-[#f5d6e6]" value="all" >Todos os profissionais</SelectItem>
                {professionalOptions.map((prof: any) => (
                  <SelectItem className="bg-[#FFF] border-[#eedde7] cursor-pointer hover:bg-[#f5d6e6]" key={prof.id} value={prof.id}>
                    {prof.display_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Popover>
            <PopoverTrigger asChild className="bg-[#fbf7f9]">
              <Button variant="outline" className="min-w-[240px] border-[#eedde7]">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {selectedDate ? format(selectedDate, "PPPP", { locale: ptBR }) : "Filtre pelo dia"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 ">
              <Calendar
                className="bg-[#FFF] rounded-md "
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] cursor-pointer bg-[#fbf7f9] focus:ring-0 border border-[#eedde7] focus:border-[#eedde7] focus:ring-2 focus:ring-[#C85691]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent className="bg-[#FFF] ">
              <SelectItem value="all" className="cursor-pointer hover:bg-[#f5d6e6]">Mostrar todos</SelectItem>
              <SelectItem value="concluido" className="cursor-pointer hover:bg-[#f5d6e6]">Concluido</SelectItem>
              <SelectItem value="pendente" className="cursor-pointer hover:bg-[#f5d6e6]">Pendente</SelectItem>
              <SelectItem value="cancelado" className="cursor-pointer hover:bg-[#f5d6e6]">Cancelado</SelectItem>
            </SelectContent>
          </Select>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4" />
            <Input
              type="search"
              placeholder="Procure por clientes..."
              className="pl-8 w-[200px] bg-[#fbf7f9]"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>
      {selectedDate && (
        <div className="flex items-center ">
          <span className="text-sm text-[#60255d] mr-2">Mostrando agendamentos para:</span>
          <Badge variant="outline" className="font-normal border-[#eedde7] text-[#60255d] bg-[#fbf7f9]">
            {format(selectedDate, "PPPP", { locale: ptBR })}
            <button
              className="ml-2 font-bold"
              onClick={() => setSelectedDate(undefined)}
            >
              X
            </button>
          </Badge>
        </div>
      )}
      <div className="border rounded-md bg-[#fbf7f9] border-[#eedde7]">
        <Table>
          <TableHeader>
            <TableRow className="border-[#eedde7]">
              <TableHead>Cliente</TableHead>
              <TableHead>Serviço</TableHead>
              <TableHead>Dia & Hora</TableHead>
              <TableHead>Profissional</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((appointment) => (
                <TableRow key={appointment.id} className="hover:bg-[#f5d6e6] border-[#eedde7] ">
                  <TableCell>
                    <div>
                      <div className="font-medium text-[#60255d] ">{appointment.cliente?.display_name || "N/A"}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-[#824A6D] ">{appointment.servico?.nome || "N/A"}</TableCell>
                  <TableCell>
                    <div className="text-[#824A6D]">
                      <div>{format(new Date(appointment.data_hora), "PPPP", { locale: ptBR })}</div>
                      <div className="text-sm text-[#824A6D]">{format(new Date(appointment.data_hora), "p", { locale: ptBR })}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-[#824A6D]">{appointment.staff?.display_name || "N/A"}</TableCell>
                  <TableCell className="text-[#FFF]">{getStatusBadge(appointment.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-green-600 hover:text-green-700"
                      onClick={() => handleActionClick("concluir", appointment)}
                      disabled={appointment.status === "concluido"}
                    >
                      Concluir
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => handleActionClick("cancelar", appointment)}
                      disabled={appointment.status === "cancelado"}
                    >
                      Cancelar
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                 Nenhum agendamento encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {/* Modal de confirmação */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {modalType === "concluir"
                ? "Deseja realmente marcar este agendamento como concluído?"
                : "Deseja realmente cancelar este agendamento?"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 ">
            {selectedAppointment && (
              <>
                <div className="text-[#824A6D]"><b className="text-[#60255d]">Cliente:</b> {selectedAppointment.cliente?.display_name || "N/A"}</div>
                <div className="text-[#824A6D]"><b className="text-[#60255d]">Serviço:</b> {selectedAppointment.servico?.nome || "N/A"}</div>
                <div className="text-[#824A6D]"><b className="text-[#60255d]">Data:</b> {format(new Date(selectedAppointment.data_hora), "PPPP", { locale: ptBR })}</div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button className="border-[#eedde7]" variant="outline" onClick={() => setModalOpen(false)} disabled={actionLoading}>
              Não
            </Button>
            <Button
              className={modalType === "concluir" ? "text-[#FFF] bg-green-600 hover:bg-green-700" : "text-[#FFF] bg-red-600 hover:bg-red-700"}
              onClick={handleConfirmAction}
              disabled={actionLoading}
            >
              Sim
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}