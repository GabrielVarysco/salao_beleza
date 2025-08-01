import { useLocation, Link } from "react-router-dom"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

import { CheckCircle } from "lucide-react"

const BookingConfirmation = () => {
  const location = useLocation()

  const bookingData = location.state || {}

  return (
    <div className="bg-[#fbf7f9]">
      <div className="max-w-md py-[46px] m-auto">
        <Card className="text-center bg-[#FFF] gap-0">
          <CardHeader>
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-[#C85691]"/>
            <CardTitle className="text-2xl mb-3">Agendamento Confirmado!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg text-[#60255d]">
              Obrigado pela confiança na Rosy Carrão
            </p>

            <div className="p-4 rounded-lg bg-[#fbf7f9]">
              <h3 className="font-medium mb-2">Detalhes do Agendamento</h3>
              <ul className="space-y-2 text-left">
                {bookingData.service && (
                  <li className="flex justify-between">
                    <span className="text-[#824A6D]">Serviço:</span>
                    <span className="font-medium">{bookingData.service}</span>
                  </li>
                )}
                {bookingData.time && (
                  <li className="flex justify-between">
                    <span className="text-[#824A6D]">Horário:</span>
                    <span className="font-medium">{bookingData.time}</span>
                  </li>
                )}
                {bookingData.stylist && (
                  <li className="flex justify-between">
                    <span className="text-[#824A6D]">Estilista:</span>
                    <span className="font-medium">{bookingData.stylist}</span>
                  </li>
                )}
              </ul>
            </div>
            <div className="text-sm text-[#824A6D] mb-7">
              <p>Nós mandaremos a confirmação do agendamento para o seu email em alguns estantes</p>
              <p className="mt-2 text-[#824A6D]">Se você precisar cancelar ou mudar de horário, por favor, nos contate com até 24 horas de antecedencia</p>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <Link to="/" className="w-full">
              <Button variant="default" className="w-full bg-[#C85691] text-[#FFF] hover:bg-[#C85691]/90">Voltar para o início</Button>
            </Link>
            <Link to="/agendamento" className="w-full">
              <Button variant="outline" className="w-full bg-[#FFF] hover:bg-[#f5d6e6] border-[#f5d6e6]">Fazer outro agendamento</Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

export default BookingConfirmation