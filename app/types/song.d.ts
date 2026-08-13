type songDataType = {
  dict: plistDictEntry[];
}

type songType = {
  trackId: number;
  title: string;
  artist: string;
  album: string;
  genre: string;
  kind: string;
  playCount: number;
  rating: number;
  src: string;
  fileSize: number;
  milliseconds: number;
}

type plistKey = {
  key: { '#text': string }[];
}

type plistInteger = {
  integer: { '#text': number }[];
}

type plistDate = {
  date: { '#text': string }[];
}

type plistString = {
  string: { '#text': string }[];
}

type plistDict = {
  dict: plistDictEntry[];
}

type plistDictEntry = plistKey | plistInteger | plistDate | plistString | plistDict;