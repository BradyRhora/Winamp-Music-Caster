import Script from "next/script";

import CastButton from "./components/CastButton";
import LoadSongs from "./lib/SongLoader";
import SongList from "./components/SongList";

export default async function Home() {
	const songs = await LoadSongs();
	
	return (
		<>
		<Script src="https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1" strategy="beforeInteractive"/>
		<Script src="js/CastController.js" strategy="beforeInteractive"/>

			<div className="flex flex-col min-h-screen w-full md:w-auto items-center justify-center bg-red-300 font-mono dark:bg-red-950 text-white">
				<div className="flex flex-col h-screen min-w-full max-w-full md:min-w-5xl md:max-w-5xl md:py-6 md:px-6 bg-red-500 dark:bg-red-900">
					<div className="flex flex-row w-full justify-center md:justify-between items-center">
							<h1 className="text-blue-300 text-4xl md:text-5xl m-2 md:m-0 font-semibold select-none">BradyCast</h1>
							<CastButton/>
					</div>
					<SongList songs={songs}/>
				</div>
			</div>
		</>
	);
}
