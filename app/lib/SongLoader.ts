import { XMLParser } from 'fast-xml-parser';
import fs from 'fs';
import path from 'path';
//import SongList from './SongList';

export async function getXmlData() {
  const filePath = path.join(process.cwd(), 'data/music_db.xml');
  const xmlData = fs.readFileSync(filePath, 'utf-8');
  const parser = new XMLParser({preserveOrder: true});
  const jsObject = parser.parse(xmlData);
  return jsObject;
};

export function extractSongs(dict : plistDictEntry[]) {
  const songs = [];
  for (let i = 0; i < dict.length; i++){
    const current  = dict[i];

    if ('key' in current) {
      continue;
    } else if ('dict' in current) {
      const songData = current.dict;
      const songObject: Partial<Record<string, string | number>> = {};
      
      for (let j = 0; j < songData.length; j += 2) 
      {
        const key = songData[j] as plistKey;
        const keyName = key.key[0]["#text"];

        const entry = songData[j+1] as plistDictEntry;
        let value: string | number | null = null;
        
        if ('integer' in entry && entry.integer.length > 0) {
          value = entry.integer[0]["#text"] as number;
        } else if ('string' in entry && entry.string.length > 0) {
          value = entry.string[0]["#text"] as string;
        } else if ('date' in entry && entry.date.length > 0) {
          value = entry.date[0]["#text"] as string;
        }

        // assign to songObject using the key name
        if (value !== null) songObject[keyName] = value;
      }

      songs.push(songObject);
    }
  }

  return songs;
}

export function parseSongs(songs : Partial<Record<string, string | number>>[]) : songType[] {
  return songs.map((song) => {
    return {
      trackId: song["Track ID"] as number,
      title: song["Name"] as string,
      artist: song["Artist"] as string,
      album: song["Album"] as string,
      genre: song["Genre"] as string,
      kind: song["Kind"] as string,
      playCount: song["Play Count"] as number,
      rating: song["Rating"] as number,
      src: (song["Location"] as string).replace("file://localhost/J:%5CMusic", ""),
      fileSize: song["Size"] as number,
      milliseconds: song["Total Time"] as number,
    }
  });
}

export default async function LoadSongs() {
  console.log("Loading XML Data");
  const data = await getXmlData();

  console.log("Parsing Songs");
  const tracksDict = data[1].plist[0].dict[7].dict;
  const songsData = extractSongs(tracksDict);
  const songs = parseSongs(songsData); // Pass into client component 

  console.log("Done");
  return songs;
}