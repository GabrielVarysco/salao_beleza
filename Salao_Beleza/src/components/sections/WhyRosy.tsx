import { CalendarDays, CheckCircle, Clock, Sparkles } from 'lucide-react'

const WhyRosy = () => {
    return (
        <section className='py-16'>
            <div className='container m-auto'>
                <div className='text-center mb-12'>
                    <h2 className='text-3xl font-serif font-semibold mb-2'> Por que escolher Rosy Carrão?</h2>
                    <p className='max-w-2xl mx-auto'>Experimente a diferença com nossos programas premium e serviços de salão de beleza</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div className="flex flex-col items-center text-center">
                        <div className="h-12 w-12 bg-[#F3E7EE80] rounded-full flex items-center justify-center mb-4">
                            <Sparkles className='text-[#C85691]'/>
                        </div>
                        <h3 className='text-xl font-medium mb-2'>Excelentes Profissionais</h3>
                        <p>
                            Nosso time de profissionais são muito bem qualificados e a par das novas tendências.
                        </p>
                    </div>

                    <div className="flex flex-col items-center text-center">
                        <div className="h-12 w-12 bg-[#F3E7EE80] rounded-full flex items-center justify-center mb-4">
                            <CheckCircle className='text-[#C85691]'/>
                        </div>
                        <h3 className='text-xl font-medium mb-2'>Produtos Premium</h3>
                        <p>
                            Nós usamos apenas os produtos de maior qualidade para nos certificar que os resultados sempre serão os melhores.
                        </p>
                    </div>

                    <div className="flex flex-col items-center text-center">
                        <div className="h-12 w-12 bg-[#F3E7EE80] rounded-full flex items-center justify-center mb-4">
                            <CalendarDays className='text-[#C85691]'/>
                        </div>
                        <h3 className='text-xl font-medium mb-2'>Agendamento Fácil</h3>
                        <p>
                            Nosso sistema de agendamento é rápido e fácil de usar, fazendo sua experiência menos estressante
                        </p>
                    </div>

                    <div className="flex flex-col items-center text-center">
                        <div className="h-12 w-12 bg-[#F3E7EE80] rounded-full flex items-center justify-center mb-4">
                            <Clock className='text-[#C85691]'/>
                        </div>
                        <h3 className='text-xl font-medium mb-2'>Horário Flexível</h3>
                        <p>
                            Abrimos 6 dias na semana com horários perfeitos para encaixar na sua agenda
                        </p>
                    </div>
                </div>
            </div>
          
        </section>
    )
}

export default WhyRosy