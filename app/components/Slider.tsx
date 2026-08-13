import { useEffect, useRef } from "react";

type SliderProps = {
    value: number,
    setValue: (v: number) => void;
    max: number,
    min?: number
}
export default function Slider({value, setValue, max, min = 0} : SliderProps) {
    const barRef = useRef<HTMLDivElement|null>(null);
    const cursorRef = useRef<HTMLDivElement|null>(null);

    function followMouse() {
        const handleMouseMove = (event: MouseEvent | TouchEvent) => {
            const bar = barRef.current;
            if (!bar) return;

            const rect = bar.getBoundingClientRect();
            let x = 0;

            if (event.type.startsWith("touch"))
                x = (event as TouchEvent).touches[0].clientX - rect.left;
            else
                x = (event as MouseEvent).clientX - rect.left;

            const percent = Math.min(1, Math.max(0, (x / bar.clientWidth)));

            const newValue = Math.round((min + (max - min) * percent) * 100) / 100;
            setValue(newValue);
        };

        const handleMouseUp = () => {
            document.removeEventListener("touchmove", handleMouseMove);
            document.removeEventListener("touchend", handleMouseUp);
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
        };

        document.addEventListener("touchmove", handleMouseMove);
        document.addEventListener("touchend", handleMouseUp);
        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);

    }

    useEffect(() => {
        const cursor = cursorRef.current;
        if (!cursor) return;

        let percent =  (value - min) / (max - min);
        percent = Math.min(1, Math.max(0, percent)) * 100;

        const halfWidth = cursor.getBoundingClientRect().width ? cursor.getBoundingClientRect().width/2 : 7.5;
        const left = `calc(${percent}% - ${halfWidth}px)`;
        cursor.style.left = left;
    }, [value, max, min])

    return (
        <div className="flex items-center ml-2 w-30 h-full cursor-pointer relative" onTouchStart={followMouse} onMouseDown={followMouse}>
            <div className="w-full h-1.5 bg-blue-950 rounded-lg" ref={barRef}></div>
            <div className="w-2 h-5 bg-blue-300 rounded-sm cursor-pointer absolute hover:bg-blue-600 hover:border border-neutral-300" ref={cursorRef} onTouchStart={followMouse} onMouseDown={followMouse}></div>
        </div>
    )
}

    