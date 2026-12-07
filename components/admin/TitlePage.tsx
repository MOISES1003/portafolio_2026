interface ITitlePageProps {
    title: string;
}


export default function TitlePage({ title }: ITitlePageProps) {
    return (
        <div className="w-full flex items-center justify-start border-b border-zinc-200 pb-3 px-2 pt-2">
            <h1 className="text-xl font-bold text-zinc-800">{title}</h1>
        </div>
    )
}