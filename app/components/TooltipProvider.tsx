"use client";

import { ReactNode } from "react";
import { createPortal } from "react-dom";
import Tooltip from "./Tooltip";

type TooltipProviderProps = {
    text: string,
    children?: ReactNode 
};

export default function TooltipProvider({text, children} : TooltipProviderProps){
    
    function showTooltip() {
        console.log("Showing tooltip");
    }

    function hideTooltip() {
        console.log("Hiding tooltip");
    }

    console.log(text);
    
    if (typeof document === 'undefined') return <></>
    return <div onMouseEnter={showTooltip} onMouseLeave={hideTooltip}>
        {children}
        {/*{createPortal(<Tooltip text={text}/>, document.body)}*/}
    </div>;
}