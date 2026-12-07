interface ContentPageProps {
    children: React.ReactNode;
}

export default function ContentPage({ children }: ContentPageProps) {
    return (
        <div className="flex flex-col min-h-screen w-full p-4 sm:p-6 gap-5 bg-zinc-50 text-zinc-900 font-sans">
            {children}
        </div>
    );
}
