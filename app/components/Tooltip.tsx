type TooltipProps = {
    text: string
};

export default function Tooltip({text} : TooltipProps) {
    return <div className="bg-gray-500 border border-red">{text}</div>
}