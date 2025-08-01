import { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { format, addDays, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale"

import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, Clock } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";

const generateTimeSlots = () => {
  const slots = [];
  const startHour = 9; // 9 AM
  const endHour = 19; // 6 PM
  
  for (let hour = startHour; hour < endHour; hour++) {
    if (hour !== 12) { // Pula o meio-dia
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
    }
    // slots.push(`${hour}:30`);
  }
  
  return slots;
};

const TIME_SLOTS = generateTimeSlots();

// Função utilitária para obter o Date de agora em Brasília (UTC-3)
function getBrasiliaNow(): Date {
  const now = new Date();
  // Horário de Brasília (UTC-3)
  const brasiliaOffsetMinutes = -3 * 60;
  const localOffsetMinutes = now.getTimezoneOffset();
  const diffMinutes = brasiliaOffsetMinutes - localOffsetMinutes;
  return new Date(now.getTime() + diffMinutes * 60 * 1000);
}

// Função utilitária para criar um Date para um slot no dia selecionado, no horário de Brasília
function getSlotDateBrasilia(date: Date, slot: string): Date {
  const [h, m] = slot.split(":").map(Number);
  // Cria o Date local
  const slotDate = new Date(date);
  slotDate.setHours(h, m, 0, 0);
  // Ajusta para o timezone de Brasília
  const brasiliaOffsetMinutes = -3 * 60;
  const localOffsetMinutes = slotDate.getTimezoneOffset();
  const diffMinutes = brasiliaOffsetMinutes - localOffsetMinutes;
  return new Date(slotDate.getTime() + diffMinutes * 60 * 1000);
}

// Função utilitária para obter o primeiro dia visível no calendário (domingo antes ou igual ao dia 1 do mês)
function getFirstVisibleDay(month: Date): Date {
  const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const dayOfWeek = firstOfMonth.getDay(); // 0 = domingo
  const diff = dayOfWeek; // quantos dias voltar
  return new Date(firstOfMonth.getFullYear(), firstOfMonth.getMonth(), 1 - diff);
}
// Função utilitária para obter o último dia visível no calendário (sábado após ou igual ao último dia do mês)
function getLastVisibleDay(month: Date): Date {
  const lastOfMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const dayOfWeek = lastOfMonth.getDay(); // 0 = domingo, 6 = sábado
  const diff = 6 - dayOfWeek; // quantos dias avançar
  return new Date(lastOfMonth.getFullYear(), lastOfMonth.getMonth(), lastOfMonth.getDate() + diff);
}

export function BookingForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  
  const preselectedServiceId = searchParams.get("service");
  
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [serviceId, setServiceId] = useState<string>(preselectedServiceId || "");
  const [stylistId, setStylistId] = useState<string>("");
  const [timeSlot, setTimeSlot] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [triggerWidth, setTriggerWidth] = useState<number>(0);
  const [services, setServices] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>(TIME_SLOTS);
  const [disabledDays, setDisabledDays] = useState<Date[]>([]);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const { user } = useAuth();

  // Buscar serviços ao montar
  useEffect(() => {
    async function fetchServices() {
      const { data, error } = await supabase
        .from('servicos')
        .select('id, nome, preco, admin_staff_id');
      if (!error && data) setServices(data);
    }
    fetchServices();
  }, []);

  // Buscar profissionais quando serviço mudar
  useEffect(() => {
    async function fetchProfessionals() {
      setProfessionals([]);
      setStylistId("");
      if (!serviceId) return;
      
      // Buscar admin_staff_id do serviço selecionado
      const selected = services.find(s => s.id === parseInt(serviceId));
      if (!selected?.admin_staff_id) return;
      
      // Buscar dados do profissional na tabela profiles
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, display_name')
        .eq('id', selected.admin_staff_id)
        .single();
      
      if (!profileError && profile) {
        setProfessionals([{ id: profile.id, nome: profile.display_name }]);
      }
    }
    fetchProfessionals();
  }, [serviceId, services]);

  // Atualizar dias bloqueados ao mudar serviço, profissional ou mês do calendário
  useEffect(() => {
    async function updateDisabledDays() {
      if (!serviceId || !stylistId) {
        setDisabledDays([]);
        return;
      }
      
      const today = new Date();
      const monthToCheck = currentMonth.getMonth();
      const yearToCheck = currentMonth.getFullYear();
      
      // Calcular o primeiro e último dia visíveis no calendário
      const firstVisibleDay = getFirstVisibleDay(currentMonth);
      const lastVisibleDay = getLastVisibleDay(currentMonth);
      
      // Definir período de busca: do maior entre hoje e o primeiro visível, até o último visível
      const startDate = new Date(Math.max(today.getTime(), firstVisibleDay.getTime()));
      const pad = (n: number) => n.toString().padStart(2, '0');
      const startDateStr = `${startDate.getFullYear()}-${pad(startDate.getMonth() + 1)}-${pad(startDate.getDate())} 00:00:00`;
      const endDateStr = `${lastVisibleDay.getFullYear()}-${pad(lastVisibleDay.getMonth() + 1)}-${pad(lastVisibleDay.getDate())} 23:59:59`;
      
      // Buscar todos os agendamentos do período de uma vez
      const { data: bookings, error } = await supabase
        .from('agendamentos')
        .select('data_hora')
        .eq('staff_id', stylistId)
        .gte('data_hora', startDateStr)
        .lte('data_hora', endDateStr);
      
      if (error) {
        setDisabledDays([]);
        return;
      }
      
      // Agrupar agendamentos por dia
      const bookingsByDay = new Map<string, string[]>();
      bookings.forEach(booking => {
        const date = new Date(booking.data_hora.replace(' ', 'T'));
        const dayKey = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
        const timeKey = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        
        if (!bookingsByDay.has(dayKey)) {
          bookingsByDay.set(dayKey, []);
        }
        bookingsByDay.get(dayKey)!.push(timeKey);
      });
      
      // Analisar cada dia do período visível
      const tempDisabledDays: Date[] = [];
      const currentDate = new Date(startDate);
      
      while (currentDate <= lastVisibleDay) {
        const dayKey = `${currentDate.getFullYear()}-${pad(currentDate.getMonth() + 1)}-${pad(currentDate.getDate())}`;
        const bookedTimes = bookingsByDay.get(dayKey) || [];
        
        // Filtrar horários disponíveis
        let availableSlots = TIME_SLOTS.filter(slot => !bookedTimes.includes(slot));
        
        // Se for hoje, verificar se já passou do último horário disponível
        const isToday = currentDate.getDate() === today.getDate() && 
                       currentDate.getMonth() === today.getMonth() && 
                       currentDate.getFullYear() === today.getFullYear();
        
        if (isToday) {
          const brasiliaNow = getBrasiliaNow();
          const lastAvailableSlot = availableSlots[availableSlots.length - 1];
          
          if (lastAvailableSlot) {
            const lastSlotDate = getSlotDateBrasilia(currentDate, lastAvailableSlot);
            // Se já passou do último horário disponível, bloquear o dia
            if (brasiliaNow >= lastSlotDate) {
              tempDisabledDays.push(new Date(currentDate));
              currentDate.setDate(currentDate.getDate() + 1);
              continue;
            }
          }
          
          // Filtrar horários passados
          availableSlots = availableSlots.filter(slot => getSlotDateBrasilia(currentDate, slot) > brasiliaNow);
        }
        
        // Se não há horários disponíveis, bloquear o dia
        if (availableSlots.length === 0) {
          tempDisabledDays.push(new Date(currentDate));
        }
        
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      setDisabledDays(tempDisabledDays);
    }
    updateDisabledDays();
  }, [serviceId, stylistId, currentMonth]);

  // Atualizar horários disponíveis ao mudar data, serviço ou profissional
  useEffect(() => {
    async function fetchBookedSlots() {
      if (!date || !serviceId || !stylistId) {
        setAvailableTimeSlots(TIME_SLOTS);
        return;
      }
      // Montar início e fim do dia no formato local
      const pad = (n: number) => n.toString().padStart(2, '0');
      const year = date.getFullYear();
      const month = pad(date.getMonth() + 1);
      const day = pad(date.getDate());
      const startOfDay = `${year}-${month}-${day} 00:00:00`;
      const endOfDay = `${year}-${month}-${day} 23:59:59`;
      // Buscar agendamentos para o profissional e data selecionados
      const { data: bookings, error } = await supabase
        .from('agendamentos')
        .select('data_hora')
        .eq('staff_id', stylistId)
        .gte('data_hora', startOfDay)
        .lte('data_hora', endOfDay);
      if (error) {
        setAvailableTimeSlots(TIME_SLOTS);
        return;
      }
      // Extrair horários já agendados
      const bookedTimes = bookings.map(b => {
        const d = new Date(b.data_hora.replace(' ', 'T'));
        return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
      });
      // Filtrar horários disponíveis
      let filteredSlots = TIME_SLOTS.filter(t => !bookedTimes.includes(t));
      // Se for hoje, filtrar horários passados com base no horário de Brasília
      const today = new Date();
      const isToday = date.getFullYear() === today.getFullYear() && date.getMonth() === today.getMonth() && date.getDate() === today.getDate();
      if (isToday) {
        const brasiliaNow = getBrasiliaNow();
        filteredSlots = filteredSlots.filter(slot => getSlotDateBrasilia(date, slot) > brasiliaNow);
      }
      setAvailableTimeSlots(filteredSlots);
    }
    fetchBookedSlots();
  }, [date, serviceId, stylistId]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Toast TODO
    if (!date || !serviceId || !stylistId || !timeSlot) {
      // Toast TODO
      return;
    }
    
    setIsLoading(true);
    
    // Montar data_hora como string local (YYYY-MM-DD HH:mm:ss)
    const [hour, minute] = timeSlot.split(":");
    const localDate = new Date(date);
    localDate.setHours(Number(hour), Number(minute), 0, 0);
    const pad = (n: number) => n.toString().padStart(2, '0');
    const localDateString =
      `${localDate.getFullYear()}-${pad(localDate.getMonth()+1)}-${pad(localDate.getDate())} ` +
      `${pad(localDate.getHours())}:${pad(localDate.getMinutes())}:00`;
    // Inserir agendamento
    const payload = {
      cliente_id: user?.id,
      staff_id: stylistId,
      servico_id: parseInt(serviceId),
      data_hora: localDateString,
      status: 'pendente',
      informacoes_adicionais: notes || null
    };
    const { error } = await supabase.from('agendamentos').insert(payload);
    setIsLoading(false);
    if (error) {
      // Toast erro
      return;
    }
    // Atualizar horários disponíveis
    setAvailableTimeSlots(prev => prev.filter(t => t !== timeSlot));
    // Redirecionar ou mostrar sucesso
    navigate("/agendamento/confirmacao", { 
      state: { 
        date: format(date, "PPP"),
        time: timeSlot,
        service: services.find(s => s.id === parseInt(serviceId))?.nome,
        stylist: professionals.find(p => p.id === stylistId)?.nome
      } 
    });
  };

  useEffect(() => {
  if (triggerRef.current) {
    setTriggerWidth(triggerRef.current.offsetWidth);
  }

  const handleResize = () => {
    if (triggerRef.current) {
      setTriggerWidth(triggerRef.current.offsetWidth);
    }
  };

  window.addEventListener("resize", handleResize);

  return () => {
    window.removeEventListener("resize", handleResize);
  };
  }, []);
  
  return (
    <Card className="w-full bg-[#FFF]">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">Agende seu atendimento</CardTitle>
        <CardDescription className="text-[#824A6D]">
          Selecione o serviço, horário e profissional de sua preferência para agendar seu atendimento.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="service">Selecione o serviço</Label>
              <Select
                value={serviceId}
                onValueChange={setServiceId}
                required
              >
                <SelectTrigger ref={triggerRef} className="cursor-pointer focus:ring-0 border border-[#eedde7] focus:border-[#eedde7] focus:ring-2 focus:ring-[#C85691]">
                  <SelectValue placeholder="Selecione o serviço" />
                </SelectTrigger>
                <SelectContent
                  style={{ width: triggerWidth }}
                  className="bg-[#FFF] border-[#eedde7]"
                >
                  {services.map(service => (
                    <SelectItem
                      className="cursor-pointer hover:bg-[#f5d6e6] mb-1 mr-1"
                      key={service.id}
                      value={service.id.toString()}
                    >
                      {service.nome} - R${service.preco}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stylist">Selecione o profissional</Label>
              <Select
                value={stylistId}
                onValueChange={setStylistId}
                required
              >
                <SelectTrigger className="cursor-pointer focus:ring-0 border border-[#eedde7] focus:border-[#eedde7] focus:ring-2 focus:ring-[#C85691]">
                  <SelectValue placeholder="Selecione o profissional" />
                </SelectTrigger>
                <SelectContent className="bg-[#FFF] border-[#eedde7]">
                  {professionals.map(prof => (
                    <SelectItem
                      className="cursor-pointer hover:bg-[#f5d6e6] mb-1 mr-1"
                      key={prof.id}
                      value={prof.id}
                    >
                      {prof.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Escolha o dia</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal border-[#eedde7] hover:bg-[#f5d6e6]"
                    )}
                    disabled={!serviceId || !stylistId}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPPP", { locale: ptBR }) : <span>Escolha o dia</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 border-[#eedde7] rounded-md">
                  <Calendar
                    className="bg-[#FFF] rounded-md"
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    onMonthChange={setCurrentMonth}
                    disabled={(day) => {
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      // Se não houver serviço ou profissional, bloqueia todos os dias
                      if (!serviceId || !stylistId) return true;
                      // Bloqueia domingos, dias passados e dias sem horários disponíveis
                      const isPastDay = day < today;
                      const isSunday = day.getDay() === 0;
                      const hasNoAvailableSlots = disabledDays.some(disabled => 
                        disabled.getFullYear() === day.getFullYear() && 
                        disabled.getMonth() === day.getMonth() && 
                        disabled.getDate() === day.getDate()
                      );
                      return isPastDay || isSunday || hasNoAvailableSlots;
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Escolha a hora</Label>
              <Select
                value={timeSlot}
                onValueChange={setTimeSlot}
                disabled={!date || !serviceId || !stylistId}
                required
              >
                <SelectTrigger className="cursor-pointer focus:ring-0 border border-[#eedde7] focus:border-[#eedde7] focus:ring-2 focus:ring-[#C85691] ">
                  <SelectValue placeholder="Escolha a hora">
                    {timeSlot ? (
                      <div className="flex items-center ">
                        <Clock className="mr-2 h-4 w-4" />
                        {timeSlot}
                      </div>
                    ) : (
                      "Escolha a hora"
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-[#FFF] border-[#eedde7]">
                  {availableTimeSlots.map(slot => (
                    <SelectItem key={slot} value={slot} className="cursor-pointer hover:bg-[#f5d6e6] mb-1 mr-1">
                      <div className="flex items-center ">
                        <Clock className="mr-2 h-4 w-4" />
                        {slot}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações adicionais (Opicional)</Label>
            <Textarea
              className="focus:ring-0 border border-[#eedde7] focus:border-[#eedde7] focus:ring-2 focus:ring-[#C85691]"
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Algum pedido especial ou observação para o seu agendamento?"
              rows={3}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full bg-[#C85691] text-[#FFF] mt-5" disabled={isLoading}>
            {isLoading ? "Processando ..." : "Agendar"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
