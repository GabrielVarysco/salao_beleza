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
import { CalendarIcon } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { ptBR } from "date-fns/locale";

export default function MeusAgendamentos() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [appointments, setAppointments] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProfessional, setSelectedProfessional] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Buscar agendamentos do usuário logado como cliente
  const fetchData = async () => {
    if (!user || !user.id) return;
    let agendamentoQuery = supabase.from("agendamentos").select("*").eq("cliente_id", user.id);
    const { data: agendamentos, error: agendamentoError } = await agendamentoQuery;
    if (agendamentoError) {
      setAppointments([]);
      setLoading(false);
      return;
    }
    // Buscar perfis dos profissionais
    const staffIds = agendamentos.map((a: any) => a.staff_id);
    const uniqueStaffIds = Array.from(new Set(staffIds.filter(Boolean)));
    const { data: perfis } = await supabase
      .from("profiles")
      .select("id, display_name")
      .in("id", uniqueStaffIds);
    // Buscar todos os serviços necessários
    const servicoIds = agendamentos.map((a: any) => a.servico_id);
    const uniqueServicoIds = Array.from(new Set(servicoIds.filter(Boolean)));
    const { data: servicos } = await supabase
      .from("servicos")
      .select("id, nome")
      .in("id", uniqueServicoIds);
    // Montar os dados finais
    const agendamentosComDados = agendamentos.map((a: any) => ({
      ...a,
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

  // Lista de profissionais para o filtro
  const professionalOptions = profiles.filter((p: any) => p.display_name);

  // Filtro dos agendamentos
  const filteredAppointments = appointments.filter(appointment => {
    if (selectedProfessional !== "all") {
      if (appointment.staff?.id !== selectedProfessional) return false;
    }
    const matchesStatus = statusFilter === "all" || appointment.status === statusFilter;
    return matchesStatus;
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

  // Modal de cancelar
  const handleCancelClick = (appointment: any) => {
    setSelectedAppointment(appointment);
    setModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedAppointment) return;
    setActionLoading(true);
    await supabase
      .from("agendamentos")
      .update({ status: "cancelado" })
      .eq("id", selectedAppointment.id);
    setActionLoading(false);
    setModalOpen(false);
    setSelectedAppointment(null);
    setLoading(true);
    await fetchData();
  };

  if (loading) return <div>Carregando...</div>;

  return (
    <div className="space-y-6 p-2 bg-[#fbf7f9] min-h-screen">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center ">
        <h2 className="text-2xl font-semibold text-[#824A6D]">Meus Agendamentos</h2>
        <div className="flex flex-wrap gap-2  items-center">
          <Select value={selectedProfessional} onValueChange={setSelectedProfessional}>
            <SelectTrigger className="w-[220px] cursor-pointer focus:ring-0 border border-[#eedde7] focus:border-[#eedde7] focus:ring-2 focus:ring-[#C85691] bg-[#fbf7f9]">
              <SelectValue placeholder="Filtre por profissional" />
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
          {/* Removido filtro por data */}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] cursor-pointer bg-[#fbf7f9] focus:ring-0 border border-[#eedde7] focus:border-[#eedde7] focus:ring-2 focus:ring-[#C85691]">
              <SelectValue placeholder="Filtre por status" />
            </SelectTrigger>
            <SelectContent className="bg-[#FFF] ">
              <SelectItem value="all" className="cursor-pointer hover:bg-[#f5d6e6]">Mostrar todos</SelectItem>
              <SelectItem value="concluido" className="cursor-pointer hover:bg-[#f5d6e6]">Concluido</SelectItem>
              <SelectItem value="pendente" className="cursor-pointer hover:bg-[#f5d6e6]">Pendente</SelectItem>
              <SelectItem value="cancelado" className="cursor-pointer hover:bg-[#f5d6e6]">Cancelado</SelectItem>
            </SelectContent>
          </Select>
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
                    {appointment.status !== "cancelado" && appointment.status !== "concluido" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => handleCancelClick(appointment)}
                      >
                        Cancelar
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                 Nenhum agendamento encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {/* Modal de confirmação */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 ">
          <div className="bg-white rounded-lg shadow-lg p-6 min-w-[320px] relative ">
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 "
              onClick={() => setModalOpen(false)}
            >
              ×
            </button>
            <div className="mb-4">
              <h2 className="text-lg font-semibold ">Deseja realmente cancelar este agendamento?</h2>
            </div>
            <div className="py-4 ">
              {selectedAppointment && (
                <>
                  <div className="text-[#824A6D]"><b className="text-[#60255d]">Serviço:</b> {selectedAppointment.servico?.nome || "N/A"}</div>
                  <div className="text-[#824A6D]"><b className="text-[#60255d]">Data:</b> {format(new Date(selectedAppointment.data_hora), "PPPP", { locale: ptBR })}</div>
                </>
              )}
            </div>
            <div className="mt-4 flex justify-end gap-2 " >
              <Button className="border-[#eedde7]" variant="outline" onClick={() => setModalOpen(false)} disabled={actionLoading}>
                Não
              </Button>
              <Button
                className="text-[#FFF] bg-red-600 hover:bg-red-700"
                onClick={handleConfirmCancel}
                disabled={actionLoading}
              >
                Sim
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 