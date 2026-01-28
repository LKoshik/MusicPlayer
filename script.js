
let masterPlay = document.getElementById("masterPlay");
let forward = document.getElementById("stepForward");
let backward = document.getElementById("stepBackward");
let pause = document.getElementById("pause");


let playlists = [];

let audio = new Audio();

document.getElementById("importBtn").addEventListener("click", () => {
    document.getElementById("folderInput").click();
});


document.getElementById("folderInput").addEventListener("change", async (e) => {
    const files = e.target.files;
    const audioFiles = [];


    for (let f of files) {
        if (f.type.startsWith("audio/")) {
            audioFiles.push(f);

        };
    };

    // audioFiles.forEach(file =>{
    //     jsmediatags.read(file, {
    //         onSuccess: tag => {
    //             let title = tag.tags.title;
    //             let artist = tag.tags.artist || "Unknown Artist";
    //             let album = tag.tags.album || "Unknown Album";

    //             let cover = null;
    //             if (tag.tags.picture) {
    //                 let { data, format } = tag.tags.picture;
    //                 let base64 = btoa(String.fromCharCode(...data));
    //                 cover = `data:${format};base64,${base64}`;
    //             }

    //             let song = {
    //                 id: Date.now() + Math.random(),
    //                 title,
    //                 artist,
    //                 album,
    //                 cover,
    //                 src: URL.createObjectURL(file),
    //                 duration: null
    //             };
    //         },

    //         onError: error => {
    //             console.log("Error reading metadata:", error);
    //             let title = file.name.replace(/\.[^/.]+$/, "");

    //             let song = {
    //                 id: Date.now() + Math.random(),
    //                 title,
    //                 artist: "Unknown artist",
    //                 album: "Unknown album",
    //                 cover: null,
    //                 src: URL.createObjectURL(file),
    //                 duration: null
    //             };
    //         }
    //     });
    // })



    function readMetadata(file) {
        return new Promise((resolve) => {
            jsmediatags.read(file, {
                onSuccess: tag => resolve({ file, tag }),
                onError: () => resolve({ file, tag: null })
            });
        });
    }

    let results = await Promise.all(audioFiles.map(f => readMetadata(f)));

    let songs = results.map(({ file, tag }) => {
        let title = tag?.tags?.title || file.name.replace(/\.[^/.]+$/, "");
        let artist = tag?.tags?.artist || "Unknown artist";
        let album = tag?.tags?.album || "Unknown album";

        let cover = null;
        if (tag?.tags?.picture) {
            let { data, format } = tag.tags.picture;
            let base64 = btoa(String.fromCharCode(...data));
            cover = `data:${format};base64,${base64}`;
        }

        return {
            id: Date.now() + Math.random(),
            title,
            artist,
            album,
            cover,
            src: URL.createObjectURL(file),
            duration: null
        }
    })



    let folderName = audioFiles[0].webkitRelativePath.split("/")[0];
    let playlist = {
        id: "Playlist-" + Date.now(),
        name: folderName,
        cover: songs.find(s => s.cover).cover || null,
        songs: songs,
        CreatedAt: Date.now()
    };
    playlists.push(playlist);
    renderPlaylistCard(playlist);


    function renderPlaylistCard(playlist) {
        let Container = document.getElementById("playlistContainer");

        let card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
        <div class="play">
                            <svg data-encore-id="icon" role="img" aria-hidden="true" viewBox="0 0 24 24">
                                <path
                                    d="m7.05 3.606 13.49 7.788a.7.7 0 0 1 0 1.212L7.05 20.394A.7.7 0 0 1 6 19.788V4.212a.7.7 0 0 1 1.05-.606">
                                </path>
                            </svg>
                        </div>
        <div class="img"><img class="br-2" src="${playlist.cover || './covers/cover1.jpeg'}" alt="Cover"></div>
        <div class="songName fw">${playlist.name}</div>
        `;

        card.dataset.playlistId = playlist.id;

        Container.appendChild(card);

        card.onclick = () => {
            loadPlaylistSongs(playlist.id);
        }

    }

    function loadPlaylistSongs(playlistId) {

        let playlist = playlists.find(p => p.id === playlistId);
        if (!playlist) return;

        const container = document.querySelector("left .songsList");
        container.innerHTML = "";

        playlist.songs.forEach((song, index) => {

            let card = document.createElement("div");
            card.classList.add("songCard");

            card.innerHTML = `
                    <div class="songCover m-1"><img src="${song.cover}"></div>
                    <div class="songName fw-0">${song.title}</div>
                `;
            card.onclick = () => playSongsOnleft(index);
            container.appendChild(card);

        });
        player.playlist = playlist;
        playSongsOnleft(0);
    }


});

let player = {
    index: 0,
    playlist: null
};

function playSongsOnleft(i) {

    audio.pause();
    audio.currentTime = 0;

    const cards = document.querySelectorAll("left .songCard");

    cards.forEach(c => c.classList.remove("playing"));
    cards[i].classList.add("playing");

    player.index = i;
    const song = player.playlist.songs[i];
    audio.src = song.src;
    audio.play();

    // UI - design
    let currentSongName = document.getElementById("currentSongName");
    currentSongName.innerHTML = song.title;
    masterPlay.classList.add("hidden");
    pause.classList.remove("hidden");


}



function timeFormat(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
}


let seekbar = document.getElementById("seekbar");

audio.ontimeupdate = () => {
    seekbar.value = Math.floor(audio.currentTime);
    document.getElementById("currentTime").textContent = timeFormat(audio.currentTime);
}

audio.onloadedmetadata = () => {
    document.getElementById("totalDuration").textContent = timeFormat(audio.duration);
    seekbar.max = Math.floor(audio.duration);
}


seekbar.addEventListener("input", () => {
    audio.currentTime = seekbar.value;
})



pause.addEventListener("click", () => {
    masterPlay.classList.remove("hidden");
    pause.classList.add("hidden");
    audio.pause();
})

masterPlay.addEventListener("click", () => {
    pause.classList.remove("hidden");
    masterPlay.classList.add("hidden");
    audio.play();
})

forward.addEventListener("click", () => {
    if (!player.playlist) return; // no playlist loaded

    if (player.index < player.playlist.songs.length - 1) {
        playSongsOnleft(player.index + 1);
    }
});

backward.addEventListener("click", () => {
    if (!player.playlist) return;

    if (player.index > 0) {
        playSongsOnleft(player.index - 1);
    }
});


audio.addEventListener("ended", ()=>{
    playNextSong();
})

let playNextSong = () =>{

    if(player.index === player.playlist.songs.length-1){
        player.index = 0;
        playSongsOnleft(player.index);
    }
    else{
        playSongsOnleft(player.index+1);
    }
}