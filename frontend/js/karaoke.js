export function startKaraoke(wordElements) {
  const audioPlayer = document.getElementById("player");
  if (!audioPlayer) {
    throw new Error("El reproductor de audio no está disponible.");
  }
  if (!Array.isArray(window.wordBoundaries)) {
    throw new Error("No se encontraron los tiempos de las palabras del audio.");
  }

  let animationFrameId = null;
  let isSyncing = false;
  let activeWordIndex = -1;

  const clearHighlights = () => {
    for (const wordElement of wordElements) {
      wordElement.classList.remove("word-highlight");
    }
    activeWordIndex = -1;
  };

  const stopSync = () => {
    isSyncing = false;
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
    clearHighlights();
  };

  const updateActiveWord = () => {
    if (audioPlayer.paused || audioPlayer.ended) {
      return;
    }

    let nextActiveWordIndex = -1;
    // Boundary offsets use the media timeline, so compare without playbackRate scaling.
    const mediaTimeSeconds = audioPlayer.currentTime;
    const wordBoundaries = window.wordBoundaries;
    if (!Array.isArray(wordBoundaries)) {
      return;
    }
    for (let index = 0; index < wordBoundaries.length; index += 1) {
      if (mediaTimeSeconds >= wordBoundaries[index].offset) {
        nextActiveWordIndex = index;
      }
    }

    if (nextActiveWordIndex !== activeWordIndex) {
      const activeBoundary = wordBoundaries[nextActiveWordIndex];
      if (activeBoundary) {
        console.log("Karaoke timing", {
          boundaryText: activeBoundary.text,
          highlightedText: wordElements[nextActiveWordIndex]?.textContent,
          audioCurrentTime: mediaTimeSeconds,
          wordOffset: activeBoundary.offset,
          differenceSeconds: mediaTimeSeconds - activeBoundary.offset,
          playbackRate: audioPlayer.playbackRate,
        });
      }
      for (const wordElement of wordElements) {
        wordElement.classList.remove("word-highlight");
      }
      wordElements[nextActiveWordIndex]?.classList.add("word-highlight");
      activeWordIndex = nextActiveWordIndex;
    }
  };

  const syncKaraoke = () => {
    animationFrameId = null;
    if (!isSyncing || audioPlayer.paused || audioPlayer.ended) {
      stopSync();
      return;
    }

    updateActiveWord();
    if (isSyncing) {
      animationFrameId = requestAnimationFrame(syncKaraoke);
    }
  };

  const startSync = () => {
    if (!isSyncing && !audioPlayer.paused && !audioPlayer.ended) {
      isSyncing = true;
      animationFrameId = requestAnimationFrame(syncKaraoke);
    }
  };

  audioPlayer.addEventListener("play", startSync);
  audioPlayer.addEventListener("timeupdate", updateActiveWord);
  audioPlayer.addEventListener("pause", stopSync);
  audioPlayer.addEventListener("ended", stopSync);
  startSync();

  return () => {
    audioPlayer.removeEventListener("play", startSync);
    audioPlayer.removeEventListener("timeupdate", updateActiveWord);
    audioPlayer.removeEventListener("pause", stopSync);
    audioPlayer.removeEventListener("ended", stopSync);
    stopSync();
  };
}
