import { useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "../ui/sheet" 
import { useIsMobile } from "@/hooks/useIsMobile"
import { Menu, X, LogOut, User } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { supabase } from "@/lib/supabase";
import { useEffect } from "react";

const Navbar = () => {
    const isMobile = useIsMobile();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { user, signOut } = useAuth();
    const [role, setRole] = useState<"admin" | "staff" | null>(null);

    // Buscar papel do usuário ao montar
    useEffect(() => {
        const fetchRole = async () => {
            if (!user || !user.id) {
                setRole(null);
                return;
            }
            const { data } = await supabase
                .from("admin_staffs")
                .select("papel")
                .eq("id", user.id)
                .single();
            setRole(data?.papel || null);
        };
        fetchRole();
    }, [user]);
    
    const closeMenu = () => setIsMenuOpen(false);

    const NavLinks = () => (
        <>
            <Link to="/" onClick={closeMenu}>
                <Button variant="ghost" className="hover:bg-[#f5d6e6]">Início</Button>
            </Link>
            <Link to="/servicos" onClick={closeMenu}>
                <Button variant="ghost" className="hover:bg-[#f5d6e6]">Serviços</Button>
            </Link>
            <Link to="/agendamento" onClick={closeMenu}>
                <Button variant="ghost" className="hover:bg-[#f5d6e6]">Agendar</Button>
            </Link>
        </>
    );
    
    const AuthLinks = () => {
        if (user) {
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="bg-[#FFF] hover:bg-[#f5d6e6] border-[#f5d6e6] flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span>{user.user_metadata.name || user.email}</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        {/* Botão Admin */}
                        {(role === "admin" || role === "staff") && (
                            <DropdownMenuItem asChild>
                                <Link to="/admin" className="text-[#824A6D] cursor-pointer font-medium">
                                    <span>Admin</span>
                                </Link>
                            </DropdownMenuItem>
                        )}
                        {/* Botão Agendamentos */}
                        <DropdownMenuItem asChild>
                            <Link to="/meus-agendamentos" className="text-[#824A6D] cursor-pointer font-medium">
                                <span>Agendamentos</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={signOut} className="text-red-600 cursor-pointer">
                            <LogOut className="mr-2 h-4 w-4" />
                            <span>Sair</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        }

        return (
            <div className="flex gap-2">
                <Link to="/entrar">
                    <Button variant="outline" className="bg-[#FFF] hover:bg-[#f5d6e6] border-[#f5d6e6]">Entrar</Button>
                </Link>
                <Link to="/cadastrar">
                    <Button className="bg-[#C85691] text-[#FFF] hover:bg-[#C85691]/90">Registrar</Button>
                </Link>
            </div>
        );
    };

    return (
        <header className="bg-background/95 backdrop-blur-[10px] supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40 w-full border-b border-[#f5d6e6]">
            <div className="container flex h-16 items-center justify-between mx-auto ">
                <div className="flex items-center gap-2">
                    <Link to="/" className="flex items-center gap-2 " onClick={closeMenu}>
                        <span className="text-3xl font-serif tracking-tight font-medium bg-gradient-to-r from-salon-500 to-salon-700 bg-clip-text text-[#c15d97] pl-10">Rosy Carrão</span>
                    </Link>
                </div>

                {isMobile ? (
                    <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                        <SheetTrigger asChild>
                            <Button size="icon" variant="ghost">
                                {isMenuOpen ? <X className="h-2 w-5 "/> : <Menu className="h-5 w-5 "/>}
                            </Button>
                        </SheetTrigger>
                        <SheetContent>
                            <div className="flex flex-col gap-4 pt-15 bg-[#FFF] h-screen p-5 ">
                                <NavLinks />
                                <hr className="border-[#f5d6e6]"/>
                                <AuthLinks />
                            </div>
                        </SheetContent>
                    </Sheet>
                ) : (
                    <div className="flex items-center gap-6 ">
                        <nav className="flex items-center gap-1">
                            <NavLinks />
                        </nav>
                        <AuthLinks/>
                    </div>
                )}
            </div>
        </header>
    )
}

export default Navbar