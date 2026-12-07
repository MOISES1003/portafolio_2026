"use client";

import "./globals.css";
import { usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "react-query";
import { Toaster } from "sonner";
import Providers from "../components/Providers";
import { useQueryCompanies } from "@/features/companies/hooks";
import { useQueryProjects } from "@/features/projects/hooks";
import Header from "@/components/Header";
import { GridBackground } from "@/components";
import { TimeMachineButton } from "@/components/TimeMachineButton";
import { Footer } from "@/components/Footer";
import { PageViewTracker } from "@/components/PageViewTracker";
import SplashLoader from "./SplashLoader";

const queryClient = new QueryClient();

export default function ClientRootLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdminOrAuth =
        pathname?.startsWith("/admin") || pathname?.startsWith("/login");

    return (
        <QueryClientProvider client={queryClient}>
            <Providers>
                <InnerQueries isAdminOrAuth={Boolean(isAdminOrAuth)}>
                    {isAdminOrAuth ? (
                        <>{children}</>
                    ) : (
                        <div className="flex flex-col min-h-screen">
                            <PageViewTracker />
                            <GridBackground />
                            <Header />
                            <main className="flex-1">{children}</main>
                            <Footer />
                            <TimeMachineButton />
                        </div>
                    )}
                </InnerQueries>
                <Toaster richColors position="top-right" />
            </Providers>
        </QueryClientProvider>
    );
}

function InnerQueries({
    children,
    isAdminOrAuth,
}: {
    children: React.ReactNode;
    isAdminOrAuth: boolean;
}) {
    const { isLoading } = useQueryProjects();
    const { isLoading: isLoadingCompany } = useQueryCompanies();
    const loading = isLoading || isLoadingCompany;

    if (isAdminOrAuth) {
        return <>{children}</>;
    }

    return (
        <>
            <SplashLoader
                logoSrc="/logo.webp"
                logoAlt="MSA Cod 117"
                isLoading={loading}
            />
            {!loading && children}
        </>
    );
}
