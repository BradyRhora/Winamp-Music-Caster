"use client";
import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import SongRow from "./SongRow";
import SongPlayer from "./SongPlayer";
import { getCookie, setCookie, shuffle } from "../lib/Helpers";
import { FaArrowDown19, FaArrowDownAZ, FaArrowUp19, FaArrowUpAZ, FaShuffle } from "react-icons/fa6";
import TooltipProvider from "./TooltipProvider";

interface SongListProps {
    songs: songType[]
}

enum SortMode {
	ALPHABETICAL,
	RATING,
	SHUFFLE
}

export const SongControlContext = createContext<{
    currentSong: songType | undefined;
    setCurrentSong: React.Dispatch<React.SetStateAction<songType | undefined>>;
    playNextSong: () => void;
    playPrevSong: () => void;
}>({
    currentSong: undefined,
    setCurrentSong: () => {},
    playNextSong: () => {},
    playPrevSong: () => {},
});

export default function SongList({songs: allSongs} : SongListProps) {
	const [currentSong, setCurrentSong] = useState<songType>();
    const [songsPerPage, setSongsPerPage] = useState(10);
    const [page, setPage] = useState(0);
	const [minStars, setMinStars] = useState(3);
	const [sortMode, setSortMode] = useState(SortMode.ALPHABETICAL);
	const [sortDescending, setSortDescending] = useState(true);
	const listRef = useRef<HTMLDivElement>(null);

	function setPageCount() {
		const height = listRef.current ? listRef.current.clientHeight : window.screen.availHeight-250;
		const newCount = Math.floor(height/65);
		setSongsPerPage(newCount);
	}

    useEffect(() => {
		setTimeout(() => setPageCount(), 0);
		
		const minStarCookie = getCookie('song-min-stars');
		if (minStarCookie) setTimeout(() => setMinStars(Number(minStarCookie)), 0);
		
		const sortModeCookie = getCookie('song-sort-mode');
		if (sortModeCookie) setTimeout(() => setSortMode(SortMode[sortModeCookie as keyof typeof SortMode]), 0);

        window.addEventListener("resize", setPageCount);
        return () => {
            window.removeEventListener("resize", setPageCount);
        };
    }, []);

	const sortedSongs = useMemo(() => {
		let sorted = [...allSongs].sort((a, b) => {
			switch (sortMode){
				case SortMode.ALPHABETICAL:
					if (a.title == null || b.title == null) return 0;
					return a.title.toString().localeCompare(b.title.toString());
				case SortMode.RATING:
					if (a.rating == null) return 1;
					if (b.rating == null) return -1;

					return b.rating - a.rating;
				default:
					return 0;
			}
		});

		if (sortMode == SortMode.SHUFFLE) sorted = shuffle(sorted);
		else if (sortDescending) sorted = sorted.reverse();
		return sorted;
	}, [allSongs, sortMode, sortDescending])

	const filterSongRatings = useCallback((songs : songType[]) => {
		return minStars == 0 ? songs : songs.filter((song) => {
			return song.rating >= minStars * 20;
		})
	}, [minStars]);
	
	const displaySongs = useMemo(() => {
		return (minStars == 0) ? sortedSongs : filterSongRatings(sortedSongs);
	}, [sortedSongs, minStars, filterSongRatings])

    const pageSongs = useMemo(() => {
			const start = page * songsPerPage;
			const end = start + songsPerPage;
	
			return displaySongs.slice(start, end);
    }, [songsPerPage, page, displaySongs])

	const maxPage = displaySongs ? Math.ceil(displaySongs.length / songsPerPage) : 0;

    function prevPage() {
		if (page > 0) setPage(page - 1);
    }

    function nextPage() {
		if (page < maxPage - 1) setPage(page + 1);
    }

	function nextSong() {
		if (!currentSong) return;
		const currentIndex = displaySongs.indexOf(currentSong);
		const nextIndex = displaySongs.length == currentIndex + 1 ? 0 : currentIndex + 1; // Loop to beginning
		setCurrentSong(displaySongs[nextIndex]);
	}

	function prevSong() {
		if (!currentSong) return;
		const currentIndex = displaySongs.indexOf(currentSong);
		const nextIndex = currentIndex == 0 ? displaySongs.length - 1 : currentIndex - 1; // Loop to end
		setCurrentSong(displaySongs[nextIndex]);
	}

	function setMinimumRatingValue(e : React.ChangeEvent<HTMLSelectElement>) {		
		setCookie('song-min-stars', e.target.value);	
		setMinStars(Number(e.target.value));
		setPage(0);
	}

	function setSortModeValue(e : React.ChangeEvent<HTMLSelectElement>) {
		const mode : SortMode = SortMode[e.target.value as keyof typeof SortMode];
		if (mode == SortMode.ALPHABETICAL) setSortDescending(false);
		setCookie('song-sort-mode', SortMode[mode]);
		setSortMode(mode);
	}

	function toggleSortDirection() {
		if (sortMode == SortMode.SHUFFLE) {
			setSortDescending(!sortDescending);
		} else {
			setSortDescending(!sortDescending);
		}
	}

    return (
		<SongControlContext.Provider value={{currentSong, setCurrentSong, playNextSong: nextSong, playPrevSong: prevSong}}>
			<div ref={listRef} className="flex-1 flex flex-col w-full mt-1"> {/* Container */}
				<div className="flex flex-row md:w-full justify-evenly"> {/* Filters */}
					<div className="flex flex-col md:flex-row justify-center">
						<span>Sort by:&nbsp;</span>
						<div className="flex flex-row">
							<select onChange={setSortModeValue} className="bg-red-950 hover:bg-rose-800 cursor-pointer text-blue-100" value={SortMode[sortMode]}>
								<option value="ALPHABETICAL">Title</option>
								<option value="RATING">Rating</option>
								<option value="SHUFFLE">Shuffle</option>
							</select>
							<button onClick={toggleSortDirection} className='bg-red-950 hover:bg-rose-800 cursor-pointer text-blue-100 p-0.5 ml-1 px-1 rounded-lg'>
								{sortMode == SortMode.ALPHABETICAL && /*<TooltipProvider text="Change Direction">*/(sortDescending ? <FaArrowUpAZ/> : <FaArrowDownAZ/>)/*</TooltipProvider>*/}
								{sortMode == SortMode.RATING && (sortDescending ? <FaArrowDown19/> : <FaArrowUp19/>)}
								{sortMode == SortMode.SHUFFLE && <FaShuffle/>}
							</button>
						</div>
					</div>
					<div className="flex flex-col md:flex-row">
						<span>Minimum Rating:&nbsp;</span>
						<select onChange={setMinimumRatingValue} className="bg-red-950 hover:bg-rose-800 cursor-pointer text-blue-100" value={minStars}>
							<option value="0">Any</option>
							<option value="1">1+</option>
							<option value="2">2+</option>
							<option value="3">3+</option>
							<option value="4">4+</option>
							<option value="5">5</option>
						</select>
					</div>
				</div>
				<div className="flex flex-col items-center">	{/* Songs */}
					<table className="w-full my-4 table-fixed">
						<thead>
						</thead>
						<tbody>
							{pageSongs?.map((song : songType) => 	<SongRow key={song.trackId} song={(song)}/>)}
						</tbody>
					</table>
				</div>
				<div className="flex flex-col justify-center items-center mt-auto"> {/* Page Controls */}
					<div className="flex text-blue-400 text-4xl select-none">
							<button onClick={prevPage} className={`${page == 0 ? 'text-gray-600' : 'hover:text-blue-800 cursor-pointer'}`}>{"<-"}</button>
							&nbsp;&nbsp;
							<button onClick={nextPage} className={`${page+1 == maxPage ? 'text-gray-600' : 'hover:text-blue-800 cursor-pointer'}`}>{"->"}</button>
					</div>
					<div className="flex items-center text-sm">
						<span>{page+1}/{maxPage}</span>
						<span className="text-2xl">&nbsp;|&nbsp;</span>
						<span>
							{Math.max(1 + (page * songsPerPage), pageSongs ? pageSongs.length : 0)}
							&nbsp;-&nbsp;
							{Math.min(displaySongs ? displaySongs.length : 0, page * songsPerPage + songsPerPage)}
							&nbsp;of&nbsp;
							 {displaySongs ? displaySongs.length : 0}
						</span>
					</div>
				</div>
			</div>
			<SongPlayer/>
		</SongControlContext.Provider>
	);
}