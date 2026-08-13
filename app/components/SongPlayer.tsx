"use client";
import React, { useRef, useEffect, useState, useCallback, useContext, useLayoutEffect } from "react";
import { FaPlay, FaPause, FaVolumeUp } from "react-icons/fa";

import Slider from "./Slider";
import { SongControlContext } from "./SongList";
import { MdSkipNext, MdSkipPrevious } from "react-icons/md";
import { getCookie, setCookie } from "../lib/Helpers";

export default function SongPlayer() {
    const {currentSong, playNextSong, playPrevSong} = useContext(SongControlContext);

    const [volume, setVolume] = useState(1);
    const [currentTimeString, setCurrentTimeString] = useState("0:00");
    const [isPlaying, setIsPlaying] = useState(false);

    const cursorDraggingRef = useRef(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    const scrubberRef = useRef<HTMLDivElement>(null);
    const cursorRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLElement>(null);

    // Functions
    const timeToRelativePercentage = useCallback((time: number) => {
        if (!audioRef.current) return 0;

        const end = audioRef.current.duration;
        const percent = (time / end) * 100;
        return percent;
    }, []);


    // Methods
    
    // forceState: True to force play, False to force pause
    const toggleAudio = useCallback((forceState: boolean|undefined = undefined) => {
        // ensure time in bounds on devices that don't call onTimeUpdate frequently

        if (audioRef.current) {
            const casting = window.isCasting();            
            let isPaused = audioRef.current?.paused;
            if (forceState != undefined) isPaused = forceState;
            else if (casting) isPaused = window.isSongPaused();

            if (!isPaused) {
                setIsPlaying(false);
                if (!casting) audioRef.current.pause();
                else window.playOrPauseSong();
                
            } else {
                setIsPlaying(true);
                if (!casting) audioRef.current.play();
                else window.playOrPauseSong();
            }
        }
    }, [setIsPlaying]);

    const setCursorPos = useCallback((time: number) => {
        if (cursorRef.current && audioRef.current) {
            const cursorWidth = cursorRef.current.clientWidth;

            const percent = timeToRelativePercentage(time);

            cursorRef.current.style.left = `calc(${percent}% - ${cursorWidth/2}px)`;
        }
    }, [cursorRef, timeToRelativePercentage]);

    function setVolumeValue(newVolume: number) {
        setCookie("volume", newVolume.toString());
        setVolume(newVolume);
    }

    function updateCursor() {
        const audio = audioRef.current;
        if (audio?.currentTime && audio?.duration) {
            const time = audio.currentTime;
            const relTime = time;
            const mins = Math.floor(relTime / 60);
            const secs = Math.floor(relTime % 60)
            setCursorPos(time);
            setCurrentTimeString(`${mins}:${secs.toString().padStart(2,"0")}`)
        }
    }

    // Mouse Callbacks
    const moveCursorToMouse = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        const target = scrubberRef.current;
        const audio = audioRef.current;
        if (!target || !audio) return;

        const rect = target.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        let percent =  mouseX / target.clientWidth;

        percent = Math.min(Math.max(percent, 0), 1);

        let time = audio.duration * percent;
        time = Math.round(time * 100) / 100;
        if (isFinite(time))
            audio.currentTime = time;
    }, [scrubberRef]);

    const updateScrubberCursorOnDrag = useCallback((e: MouseEvent | React.MouseEvent<HTMLDivElement>) => {
        moveCursorToMouse(e as React.MouseEvent<HTMLDivElement>);
    }, [moveCursorToMouse]);

    function scrubberMouseDownHandler(e: React.MouseEvent<HTMLDivElement>) {
        if (e.button !== 0) return; // Only handle left mouse button

        moveCursorToMouse(e);
        document.addEventListener('mousemove', updateScrubberCursorOnDrag);
        cursorDraggingRef.current = true;
    }

    function pauseButtonHandleClick(e: React.MouseEvent<HTMLDivElement>) {
        if (e.button === 0) {
            toggleAudio();
        }
    }

    const releaseCursor = useCallback(() => {
        if (cursorDraggingRef.current) {
            document.removeEventListener('mousemove', updateScrubberCursorOnDrag);
            cursorDraggingRef.current = false;
        }
    }, [updateScrubberCursorOnDrag]);


    // Audio Event Handler
    function audioEndHandler() {
        playNextSong();
    }


    // Effects
    useEffect(() => {
        document.addEventListener("mouseup", releaseCursor);

        return () => {
            document.removeEventListener("mouseup", releaseCursor);
        }
    }, [releaseCursor, timeToRelativePercentage]);

    const didMount = useRef(false);
    useEffect(() => {
        if (!didMount.current) {
            didMount.current = true;
            return;
        }

        if (audioRef.current)
            audioRef.current.volume = volume;

        //setCookie("volume", volume.toString());
    }, [volume])

    useLayoutEffect(() => {
        const volCookie = getCookie("volume");
        if (volCookie) setTimeout(() => setVolume(Number(volCookie)), 0);

        if (audioRef.current && currentSong?.src) {
            // TODO: Auto update 'seek' time from cast event
            const startSong = async () => {  
                toggleAudio(true);  
                setCurrentTimeString("0:00");
            }

            startSong();

            // Auto scroll for long names
            if (titleRef.current) {
                const title = titleRef.current;
                if (title.scrollWidth > title.clientWidth) {

                    let scrollPos = 0;
                    let paused = true;
                    const autoScroll = () => {
                        title.scroll(scrollPos, 0);

                        if (!paused && scrollPos < title.scrollWidth - title.clientWidth) {
                            scrollPos += .25;
                        } else if (!paused){
                            paused = true;
                            setTimeout(() => {
                                scrollPos = 0;
                                setTimeout(() => {paused = false}, 1500)
                            }, 4000)
                        }
                    }

                    const scrollInterval = setInterval(autoScroll, 10);
                    setTimeout(() => {paused = false}, 2000)
                    return () => clearInterval(scrollInterval);
                }
            }
        }
    }, [currentSong, toggleAudio])

    let songSeconds = '';
    let songMinutes = 0;

    if (currentSong?.milliseconds) {
        const seconds = currentSong.milliseconds / 1000;

        songMinutes = Math.floor(seconds / 60);        
        songSeconds = Math.ceil(seconds % 60).toString().padStart(2,"0");
    }

    return (
        <div className={`${!currentSong ? 'hidden' : ''} select-none md:absolute md:bottom-0 md:right-0 md:m-3 md:rounded-2xl md:min-w-md md:max-w-md bg-blue-400 dark:bg-blue-900 drop-shadow-2xl/70`}>
            <audio ref={audioRef} src={currentSong?.src} onTimeUpdate={updateCursor} onEnded={audioEndHandler}></audio>
            <b><i ref={titleRef} className="block text-lg dark:text-blue-300 text-blue-950 w-full text-center pt-1 drop-shadow-lg/50 drop-shadow-blue-700 px-2 whitespace-nowrap overflow-hidden">
                {currentSong && currentSong.artist != undefined && currentSong.artist + ' -'} {currentSong?.title}
            </i></b>
            <div className="w-full h-full flex flex-col justify-center dark:text-blue-300 text-blue-700">
                <div className="flex flex-row justify-between items-center">
                    <div className="flex flex-row *:flex *:items-center *:cursor-pointer *:hover:text-blue-500 m-2">
                        <div className='text-2xl' onMouseDown={pauseButtonHandleClick}>{isPlaying ? <FaPause /> : <FaPlay/>}</div>
                        <div className='text-4xl' onMouseDown={playPrevSong}><MdSkipPrevious/></div>
                        <div className='text-4xl' onMouseDown={playNextSong}><MdSkipNext/></div>
                    </div>

                    <div className="flex-1 rounded overflow-hidden w-auto h-4 m-3 ml-0 border-blue-600 dark:border-blue-300 bg-blue-950 cursor-pointer" ref={scrubberRef} onMouseDown={scrubberMouseDownHandler}>
                        <div className="relative w-1 h-full bg-blue-300 cursor-pointer" ref={cursorRef}></div>
                    </div>
                </div>

                <div className="flex items-center justify-between h-6 w-full p-1 pr-2">
                    <div className="ml-2">{currentTimeString}/{songMinutes}:{songSeconds}</div>
                    <div className="flex items-center"><FaVolumeUp/><Slider value={volume} setValue={setVolumeValue} max={1}/></div>
                </div>
            </div>
        </div>
    )
}
    