var CastSession = null;
var Player = null;
var PlayerController = null;
var IsPaused = true;

initializeCastApi = function() {
  const castContext = cast.framework.CastContext.getInstance();

  castContext.setOptions({
    receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
    autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED
  });

  castContext.addEventListener(
    cast.framework.CastContextEventType.SESSION_STATE_CHANGED,
    onSessionStateChange
  );
};

function onSessionStateChange(event) {
  const sessionState = event.sessionState;

  switch(sessionState) {  
    case cast.framework.SessionState.SESSION_STARTED:
    case cast.framework.SessionState.SESSION_RESUMED:
      console.log("Cast Session connected")
      CastSession = cast.framework.CastContext.getInstance().getCurrentSession();

      Player = new cast.framework.RemotePlayer();
      PlayerController = new cast.framework.RemotePlayerController(Player);
      PlayerController.addEventListener(cast.framework.RemotePlayerEventType.ANY_CHANGE, onPlayerStateChange);

      break;
    case cast.framework.SessionState.SESSION_ENDED: 
    case cast.framework.SessionState.SESSION_START_FAILED:
    case cast.framework.SessionState.SESSION_RESUME_FAILED:
    default:
      console.log('New cast state: ' + sessionState);
      break;
  }
}

function onPlayerStateChange(event) {
  switch(event.field) {
    case 'isPaused':
      IsPaused = event.value;
      break;
    case 'currentTime':
      // Set UI seek time... somehow
      break;
    case 'volumeLevel':
      // Set UI volume... yeah
      break;
  }
}

function ensureSession() {
  if (CastSession == null || CastSession.getSessionState() == 'SESSION_ENDED') {
    console.warn("There is no active cast session.");
    return false;
  }

  return true;
}

castSong = function(songInfo) {
  if (CastSession == null) getSession();
  if (CastSession == null) return;
  
  let src = songInfo.src;
  let contentType = 'audio/mpeg';
  if (src.slice(-4) == 'flac') contentType = 'audio/flac';

  let srcURL = 'http://192.168.0.88:4050/'+src; // Would be nice to not have this hard-coded
  let mediaInfo = new chrome.cast.media.MediaInfo(srcURL, contentType);

  mediaInfo.metadata = new chrome.cast.media.MusicTrackMediaMetadata();
  mediaInfo.metadata.artist = songInfo.artist;
  mediaInfo.metadata.albumName = songInfo.album;
  mediaInfo.metadata.title = songInfo.title;
  mediaInfo.metadata.songName = songInfo.title;

  mediaInfo.streamType = chrome.cast.media.StreamType.BUFFERED;

  let request = new chrome.cast.media.LoadRequest(mediaInfo);
  request.autoplay = true;

  CastSession.loadMedia(request).then(
    function() { 
      console.log("Cast success"); 
    },
    function(errorCode) { console.log("Error code: " + errorCode); }
  );
}

isCasting = function() {
  return (CastSession != null && CastSession.getSessionState() != 'SESSION_ENDED');
}

isSongPaused = function() {
  if (!ensureSession) return;

  return IsPaused;
}

playOrPauseSong = function() {
  if (!ensureSession) return;

  IsPaused = !IsPaused;
  PlayerController.playOrPause();
}

seekSong = function(time) { // In Seconds
  if (!ensureSession) return;

  PlayerController.seek(time);
}

setSongVolume = function(vol) { // 0.0 - 1.0 
  if (!ensureSession) return;

  PlayerController.setVolumeLevel(vol);

  // TODO: Listen for volume change event to update UI
  //   player.addEventListener(cast.framework.RemotePlayerEventType.VOLUME_LEVEL_CHANGED, function(event) {
  //   console.log('Volume changed to:', event.volumeLevel);
  // });
}

window['__onGCastApiAvailable'] = function(isAvailable) {
    if (isAvailable) {
        initializeCastApi();
    }
};