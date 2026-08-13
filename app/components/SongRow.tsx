import { useContext } from "react";
import { SongControlContext } from "./SongList";

interface SongRowProps {
    song: songType
}

export default function SongRow({song} : SongRowProps) {
    const starCount = song.rating / 20;
    const {currentSong, setCurrentSong} = useContext(SongControlContext);

    function songClicked() {
        setCurrentSong(song);

        if (window.isCasting()) window.castSong(song);
    }

    return (
    <tr key={song.trackId} onClick={songClicked} className={`${currentSong?.trackId == song.trackId ? 'font-bold text-blue-400 bg-linear-to-r from-rose-500 to-blue-300 dark:to-red-500 drop-shadow-lg/40' : 'drop-shadow-lg/50'}  hover:bg-blue-300 hover:text-black cursor-pointer overflow-y-visible`}>
        <td className="md:w-md px-2 py-1 rounded-l-xl">
            <div className="text-sm/tight md:text-lg/tight whitespace-nowrap overflow-hidden text-ellipsis">{song.title}</div>
            <div className="text-xs md:text-sm whitespace-nowrap overflow-hidden text-ellipsis">
                {song.artist}
            </div>
        </td>
        <td className="md:w-sm rounded-r-xl text-sm md:text-lg md:rounded-r-none whitespace-nowrap overflow-hidden text-ellipsis">
            {song.album}
        </td>
        <td className="text-center h-full md:w-xsm align-middle md:rounded-r-xl hidden md:block">
            <span className="align-middle">
                {"⭐".repeat(starCount)}
            </span>
            <span className="text-black text-2xl align-middle">
                {"\u2605".repeat(5-starCount)}
            </span>
        </td>
    </tr>
    )
}