import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BarChart, LineChart, PieChart } from "lucide-react";
import { ResponsiveContainer, LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart as ReBarChart, Bar, PieChart as RePieChart, Pie, Cell } from "recharts";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";

const COLORS = ["#C15896", "#D37CB4", "#E4AFD2", "#F0D1E5"];

export function AdminAnalytics() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState("month");
  const [role, setRole] = useState<"admin" | "staff" | null>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProfessional, setSelectedProfessional] = useState<string>("all");
  const [profiles, setProfiles] = useState<any[]>([]);

  // Fetch user role and data
  useEffect(() => {
    if (!user) return;
    setLoading(true);

    const fetchData = async () => {
      // Get user role
      const { data: staffData } = await supabase
        .from("admin_staffs")
        .select("papel")
        .eq("id", user.id)
        .single();

      const papel = staffData?.papel;
      setRole(papel);

      // Fetch appointments
      let appointmentsQuery = supabase.from("agendamentos").select("*");
      let servicesQuery = supabase.from("servicos").select("*");

      if (papel === "staff") {
        appointmentsQuery = appointmentsQuery.eq("staff_id", user.id);
        servicesQuery = servicesQuery.eq("admin_staff_id", user.id);
      } else if (papel === "admin" && selectedProfessional !== "all") {
        appointmentsQuery = appointmentsQuery.eq("staff_id", selectedProfessional);
        servicesQuery = servicesQuery.eq("admin_staff_id", selectedProfessional);
      }

      const [{ data: appointmentsData }, { data: servicesData }] = await Promise.all([
        appointmentsQuery,
        servicesQuery,
      ]);

      setAppointments(appointmentsData || []);
      setServices(servicesData || []);

      // Buscar perfis dos profissionais para o filtro (mostrar todos, não só os que têm agendamento)
      if (papel === "admin") {
        // 1. Buscar todos os admin_staffs
        const { data: staffs } = await supabase.from("admin_staffs").select("id, papel");
        let perfis: any[] = [];
        if (staffs && staffs.length > 0) {
          const staffIds = staffs.map((s: any) => s.id);
          // 2. Buscar nomes na tabela profiles
          const { data: profilesData } = await supabase
            .from("profiles")
            .select("id, display_name")
            .in("id", staffIds);
          // 3. Juntar os dados
          perfis = staffs.map((s: any) => ({
            ...s,
            display_name: profilesData?.find((p: any) => p.id === s.id)?.display_name || s.id
          }));
        }
        setProfiles(perfis);
      } else {
        setProfiles([]);
      }
      setLoading(false);
    };

    fetchData();
    // eslint-disable-next-line
  }, [user, selectedProfessional]);

  // Função para filtrar agendamentos pelo período selecionado
  function filterByTimeRange(appointments: any[], timeRange: string) {
    const now = new Date();
    let start: Date, end: Date;
    if (timeRange === "week") {
      start = startOfWeek(now, { weekStartsOn: 0 });
      end = endOfWeek(now, { weekStartsOn: 0 });
    } else if (timeRange === "month") {
      start = startOfMonth(now);
      end = endOfMonth(now);
    } else { // year
      start = startOfYear(now);
      end = endOfYear(now);
    }
    return appointments.filter(appt => {
      const date = new Date(appt.data_hora);
      return isWithinInterval(date, { start, end });
    });
  }

  // Labels em português para dias da semana e meses
  const WEEKDAYS_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const MONTHS_PT = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

  // Analytics calculations
  // Revenue: sum of all service prices for confirmed appointments
  const filteredAppointments = filterByTimeRange(appointments, timeRange);
  const revenueByMonth: Record<string, number> = {};
  const appointmentsByDay: Record<string, number> = { Dom: 0, Seg: 0, Ter: 0, Qua: 0, Qui: 0, Sex: 0, Sáb: 0 };
  const serviceDistribution: Record<string, number> = {};

  filteredAppointments.forEach((appt) => {
    const date = new Date(appt.data_hora);
    const month = MONTHS_PT[date.getMonth()];
    const day = WEEKDAYS_PT[date.getDay()];
    const service = services.find(s => s.id === appt.servico_id);

    // Revenue by month
    if (appt.status === "concluido" && service) {
      revenueByMonth[month] = (revenueByMonth[month] || 0) + Number(service.preco);
    }
    // Appointments by day
    if (day in appointmentsByDay) {
      appointmentsByDay[day] += 1;
    }
    // Service distribution
    if (service) {
      serviceDistribution[service.nome] = (serviceDistribution[service.nome] || 0) + 1;
    }
  });

  // Prepare chart data
  const REVENUE_DATA = Object.entries(revenueByMonth).map(([name, revenue]) => ({ name, revenue }));
  const APPOINTMENTS_DATA = Object.entries(appointmentsByDay).map(([name, appointments]) => ({ name, appointments }));
  const SERVICES_DATA = Object.entries(serviceDistribution).map(([name, value]) => ({ name, value }));

  // Tooltips em português
  const tooltipFormatter = (value: any, name: any) => {
    if (name === 'revenue') return [`R$ ${value.toLocaleString('pt-BR')}`, 'Receita'];
    if (name === 'appointments') return [value, 'Agendamentos'];
    if (name === 'value') return [value, 'Serviços'];
    return [value, name];
  };

  if (loading) return <div>Carregando...</div>;

  // Mensagem dinâmica para o gráfico de faturamento
  const revenueDescription =
    timeRange === "week"
      ? "Receita semanal do ano atual"
      : timeRange === "month"
      ? "Receita mensal do ano atual"
      : "Receita anual";

  return (
    <div className="space-y-6 p-2 bg-[#fbf7f9]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-semibold text-[#824A6D]">Analytics Dashboard</h2>
        <div className="flex gap-2 items-center bg-[#FFF]">
          {role === "admin" && (
            <Select value={selectedProfessional} onValueChange={setSelectedProfessional}>
              <SelectTrigger className="w-[220px] text-[#824A6D] cursor-pointer border-[#eedde7]">
                <SelectValue placeholder="Filtre por profissional" />
              </SelectTrigger>
              <SelectContent className="bg-[#FFF] border-[#eedde7]">
                <SelectItem className="cursor-pointer hover:bg-[#f5d6e6]" value="all">Todos os profissionais</SelectItem>
                {profiles.map((prof: any) => (
                  <SelectItem className="cursor-pointer hover:bg-[#f5d6e6]" key={prof.id} value={prof.id}>
                    {prof.display_name || prof.id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="border-[#eedde7] w-[180px] cursor-pointer text-[#824A6D]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent className="bg-[#FFF] border-[#eedde7]">
              <SelectItem value="week" className="cursor-pointer hover:bg-[#f5d6e6]">Esta Semana</SelectItem>
              <SelectItem value="month" className="cursor-pointer hover:bg-[#f5d6e6]">Este Mês</SelectItem>
              <SelectItem value="year" className="cursor-pointer hover:bg-[#f5d6e6]">Este Ano</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 ">
        <Card className="bg-[#FFF]">
          <CardHeader className="pb-2">
            <CardTitle className="text-3xl text-[#824A6D]">Receita Total</CardTitle>
            <CardDescription className="text-[#60255d]">
              Receita do período selecionado.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-[#412537]">
            <div className="text-2xl font-bold">
              R${filteredAppointments.reduce((acc, appt) => {
                const service = services.find(s => s.id === appt.servico_id);
                if (appt.status === "concluido" && service) {
                  return acc + Number(service.preco);
                }
                return acc;
              }, 0).toLocaleString("pt-BR")}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-[#FFF]">
          <CardHeader className="pb-2">
            <CardTitle className="text-3xl text-[#824A6D]">Agendamentos Totais</CardTitle>
            <CardDescription className="text-[#60255d]">
              Agendamentos no período selecionado.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-[#412537]">
            <div className="text-2xl font-bold">{filteredAppointments.length}</div>
          </CardContent>
        </Card>
      </div>
      <Tabs defaultValue="revenue" >
        <TabsList className="mb-4 bg-[#F3E7EE]">
          <TabsTrigger value="revenue" className="focus:bg-[#FFF]">
            <LineChart className="h-4 w-4 mr-2" />
            Faturamento 
          </TabsTrigger>
          <TabsTrigger value="appointments" className="focus:bg-[#FFF]">
            <BarChart className="h-4 w-4 mr-2" />
            Agendamentos
          </TabsTrigger>
          <TabsTrigger value="services" className="focus:bg-[#FFF]">
            <PieChart className="h-4 w-4 mr-2" />
            Serviços
          </TabsTrigger>
        </TabsList>
        <TabsContent value="revenue" className="mt-0">
          <Card className="bg-[#FFF] ">
            <CardHeader>
              <CardTitle className="text-2xl text-[#824A6D]">Faturamento ao Longo do Tempo</CardTitle>
              <CardDescription className="text-md text-[#60255d]">
                {revenueDescription}
              </CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ReLineChart data={REVENUE_DATA} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={tooltipFormatter} />
                  <Line type="monotone" dataKey="revenue" stroke="#C15896" strokeWidth={2} />
                </ReLineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="appointments" className="mt-0">
          <Card className="bg-[#FFF]">
            <CardHeader>
              <CardTitle className="text-2xl text-[#824A6D]">Agendamentos por Dia</CardTitle>
              <CardDescription className="text-md text-[#60255d]">
                Número de agendamentos por dia da semana
              </CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ReBarChart data={APPOINTMENTS_DATA} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={tooltipFormatter} />
                  <Bar dataKey="appointments" fill="#C15896" radius={[4, 4, 0, 0]} />
                </ReBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="services" className="mt-0">
          <Card className="bg-[#FFF]">
            <CardHeader>
              <CardTitle className="text-2xl text-[#824A6D]">Distribuição de Serviços</CardTitle>
              <CardDescription className="text-md text-[#60255d]">
                Divisão percentual por tipo de serviço.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={SERVICES_DATA}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={({ name, percent }) => `${name}: ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {SERVICES_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={tooltipFormatter} />
                </RePieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}