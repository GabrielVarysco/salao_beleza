import { Link } from "react-router-dom"

const Footer = () => {
  return (
      <footer className="py-8 border-t border-[#f5d6e6] bg-[#F3E7EE]">
        <div className="container mx-auto px-4 ">
          <div className="grid mx-0 justify-center md:grid-cols-2 sm:grid-cols-1 xl:grid-cols-4 gap-8 sm:mx-25">
            <div>
              <h3 className="text-lg font-medium mb-4 font-serif">Rosy Carrão</h3>
              <p className="text-sm text-[#824A6D]">Seu destino para um <br/> tratamento de beleza premium</p>
            </div>
            <div>
              <h4 className="text-md font-medium mb-4">Links diretos</h4>
              <ul className="space-y-2 text-sm ">
                <li>
                  <Link to="/" className="text-[#824A6D] hover:text-[#c26ea3] transition-colors duration-[500ms] ease-in-out">Início</Link>
                </li>
                <li>
                  <Link to="/servicos" className="text-[#824A6D] hover:text-[#c26ea3] transition-colors duration-[500ms] ease-in-out">Serviços</Link>
                </li>
                <li>
                  <Link to="/agendamento" className="text-[#824A6D] hover:text-[#c26ea3] transition-colors duration-[500ms] ease-in-out">Agendar</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-md font-medium mb-4">Nossos Serviços</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/" className="text-[#824A6D] hover:text-[#c26ea3] transition-colors duration-[500ms] ease-in-out">Cortar cabelo</Link>
                </li>
                <li>
                  <Link to="/" className="text-[#824A6D] hover:text-[#c26ea3] transition-colors duration-[500ms] ease-in-out">Pintar cabelo</Link>
                </li>
                <li>
                  <Link to="/" className="text-[#824A6D] hover:text-[#c26ea3] transition-colors duration-[500ms] ease-in-out">Maquiagem facial</Link>
                </li>
                <li>
                  <Link to="/" className="text-[#824A6D] hover:text-[#c26ea3] transition-colors duration-[500ms] ease-in-out">Manicure & Pedicure</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-md font-medium mb-4">Contato</h4>
              <address className="not-italic text-sm text-muted-foreground">
                <p className="text-[#824A6D]">R. Maurício Cardoso, 1354 - Sala 102 - Aparecida</p>
                <p className="text-[#824A6D]">Frederico Westphalen - RS, 98400-000</p>
                <p className="mt-2 text-[#824A6D]">(55) 99696-9984</p>
                <p className="text-[#824A6D]">Email:</p>
              </address>
            </div>
          </div>
          <div className="mt-8 pt-4 border-t border-[#edc0da] text-center text-sm">
            <p className="text-[#824A6D]">&copy; {new Date().getFullYear()} Rosy Carrão. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
  )
}

export default Footer