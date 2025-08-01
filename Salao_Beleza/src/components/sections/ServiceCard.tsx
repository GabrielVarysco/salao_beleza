import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "../ui/button";

import { type Service } from "@/data/services"

const ServiceCard = ({ id, name, description, price, duration, image }: Service) => {
    return (
        <Card className="overflow-hidden transition-all hover:shadow-md pt-0 bg-[#FFF]">
            <div className="w-full h-48 bg-cover bg-center border-[#f5d6e6]"
                style={{ backgroundImage: `url(${image})` }}
            />
            <CardHeader>
                <CardTitle>{name}</CardTitle>
                <CardDescription>
                    <div className="flex justify-between items-center mt-1">
                        <span>R${price}</span>
                        <span >{duration}min</span>
                    </div>
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-sm">{description}</p>
            </CardContent>
            <CardFooter>
                <Link to={`/agendamento?service=${id}`} className="w-full">
                    <Button className="w-full bg-[#C85691] text-[#FFF] hover:bg-[#C85691]/90">Agendar um horário</Button>
                </Link>
            </CardFooter>
        </Card>
    )
}

export default ServiceCard