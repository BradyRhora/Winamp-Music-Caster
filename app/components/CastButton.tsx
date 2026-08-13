'use client';

declare global {
  interface Window {
	castSong: (src: songType) => void;
	isCasting: () => boolean;
	playOrPauseSong: () => void;
	seekSong: (time: number) => void;
	setSongVolume: (vol: number) => void;
	isSongPaused: () => boolean;
  }
}

// TODO: Automatically cast from current position if already playing

export default function CastButton() {
  return (
	<div className="flex items-center bg-blue-400 dark:bg-blue-900 text-blue-900 dark:text-blue-300 rounded-xl p-1 mx-1">
		<div className="text-md md:text-xl select-none"><span className="hidden md:block">Connect to Cast Device<span className="text-2xl">&nbsp;➡</span>&nbsp;</span></div>
		<div className="h-8 md:h-10 bg-blue-200 hover:bg-blue-300 rounded-xl px-1 transition-colors">
			<google-cast-launcher className="cursor-pointer"></google-cast-launcher>
		</div>
	</div>
  );
}
