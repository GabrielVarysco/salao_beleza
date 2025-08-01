import { useState, useEffect } from "react";

const mobileScreen = 768;

export function useIsMobile() {
    const [isMobile, setIsMobile] = useState<boolean>(
        () => window.matchMedia(`(max-width: ${mobileScreen}px)`).matches
    )

    useEffect(() => {
        const mediaQuery = window.matchMedia(`(max-width: ${mobileScreen}px)`)

        const handleScreenChange = (e: MediaQueryListEvent) => {
            setIsMobile(e.matches)
        }

        mediaQuery.addEventListener("change", handleScreenChange)

        setIsMobile(mediaQuery.matches)

        return () => mediaQuery.removeEventListener("change", handleScreenChange)
    }, [])

    return isMobile
}

