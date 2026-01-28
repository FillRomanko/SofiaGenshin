// maybe I need more than one file

const SceneManager = {
    current: null,

    change(newScene) {
        if (this.current && this.current.exit) {
            this.current.exit();
        }
        this.current = newScene;
        if (this.current && this.current.enter) {
            this.current.enter();
        }
    },

    handleClick(event) {
        if (this.current && this.current.handleClick) {
            this.current.handleClick(event);
        }
    },

    handleKeydown(event) {
        if (this.current && this.current.handleKeydown) {
            this.current.handleKeydown(event);
        }
    }
};

const LoadContentScreen = {
    enter() {
        const div = document.createElement('div');
        div.id = 'load-content-screen';

        let icons = "";
        for (let i = 1; i <= 7; i++) {
            icons += `
              <div class="icon-wrapper">
                <img class="gray-icon" src="./images/${i}.svg" />
                <img class="icon colored-icon" src="./images/${i}.svg" />
              </div>
            `;
        }

        div.className = 'load-content-screen';
        div.innerHTML = icons;

        document.body.appendChild(div);
    },
    exit() {
        document.querySelectorAll(".load-content-screen").forEach(screen => screen.remove());
    }
};

const FirstLoadScreen = {
    enter() {
        SoundManager.LoadSound();
        VideoManager.LoadAllVideo();
        const div = document.createElement('div');
        div.id = 'clickMe';
        div.textContent = 'Пожалуйста, нажмите любую клавишу';
        document.body.appendChild(div);
    },
    exit() {
        document.getElementById('clickMe').remove();
        console.log('Now we can start');
    },
    handleClick(event) {
        SceneManager.change(MainMenuScene)
    },
    handleKeydown(event) {
        SceneManager.change(MainMenuScene)
    }
}

const MainMenuScene = {
    enter() {
        console.log('Enter MainMenuScene');
        const div = document.createElement('img');
        div.id = 'Gate';
        div.src='./images/Gate.png';
        document.body.appendChild(div);
        SoundManager.playMainTheme()
    },
    exit() {
        console.log("Exit MainMenuScene");
        document.getElementById('Gate').remove();
        VideoManager.playFirstClip();
    },
    handleClick(event) {
        SoundManager.stopMainTheme();
        SceneManager.change(OpenTheDoor);
    }
};

const OpenTheDoor = {
    enter() {
        setTimeout(() => {
            SoundManager.throwFlash();
            setTimeout(() => {
                const div = document.createElement('div');
                div.id = 'Flash';
                document.body.appendChild(div);
            }, 250);

            setTimeout(() => {
                document.getElementById('Flash').remove();
                SceneManager.change(FirstDialoge);
            }, 2500)
            console.log('Open The Door');
        }, 500)
    },
    exit() {
        console.log('Exit The Door');
    }
}

const FirstDialoge = {
    clickCount: 0,
    phrases: [
        "Брат и сестра, прибывшие сюда из другого мира хотели покинуть его и отправиться в следующий. Однако неизвестное божество встало на их пути...",
        "Так неизвестная богиня забрала её брата. Богиня наложила какое-то проклятье, из-за чего сестра потеряла все свои силы и была вынуждена остаться здесь...",
        "Теперь сестре предстояло найти своего брата, сразиться с орденом бездны, уничтожить небесный порядок, сделать ежедневки и выбить вайфу."
    ],
    currentPhraseIndex: 0,
    currentCharIndex: 0,
    typingIntervalId: null,
    element: null,

    enter() {
        SoundManager.playGameTheme();
        VideoManager.playDialogClip();
        setTimeout(() => {
            this.element = document.createElement('div');
            this.element.id = 'dialog';
            document.body.appendChild(this.element);
            this.startTypingCurrentPhrase();
        }, 500)
    },

    exit() {
        if (this.typingIntervalId !== null) {
            clearInterval(this.typingIntervalId);
            this.typingIntervalId = null;
        }
        if (this.element) {
            this.element.remove();
            this.element = null;
        }
    },

    startTypingCurrentPhrase() {
        if (!this.element) return;

        const phrase = this.phrases[this.currentPhraseIndex] || '';
        this.element.textContent = '';
        this.currentCharIndex = 0;

        if (this.typingIntervalId !== null) {
            clearInterval(this.typingIntervalId);
        }

        this.typingIntervalId = setInterval(() => {
            const phrase = this.phrases[this.currentPhraseIndex] || '';

            if (this.currentCharIndex < phrase.length) {
                this.element.textContent += phrase[this.currentCharIndex];
                this.currentCharIndex++;
            } else {
                clearInterval(this.typingIntervalId);
                this.typingIntervalId = null;
            }
        }, 100);
    },

    handleClick(event) {
        this.clickCount++;

        if (this.clickCount >= 4) {
            VideoManager.stopDialog();
            SceneManager.change(BlackScreen);
            return;
        }

        const phrase = this.phrases[this.currentPhraseIndex];

        const isTyping = this.currentCharIndex < phrase.length || this.typingIntervalId !== null;
        if (isTyping) {
            return;
        }

        if (this.currentPhraseIndex < this.phrases.length - 1) {
            this.currentPhraseIndex++;
            this.startTypingCurrentPhrase();
        } else {
            VideoManager.stopDialog();
            SceneManager.change(BlackScreen);
        }
    }
};

const BlackScreen = {
    phrases: [
        "Дальше было много интересных событий. Но кто-то проскипал все диалоги.<br> Сестре удалось свергнуть селестию, победить орден бездны и спасти брата.",
        "Но мы кое о чём забыли...",
        "Аx да!",
        "ВЫБИТЬ ВАЙФУ"
    ],
    enter() {
        for (let i = 0; i < this.phrases.length; i++) {
            const div = document.createElement('div');
            div.className = 'black-screen';
            div.id = `black${i}`;
            div.innerHTML = this.phrases[i];
            document.body.appendChild(div);
        }
        setTimeout(() => {
            SceneManager.change();
        }, 18000)
    },
    exit() {
        document.querySelectorAll('.black-screen').forEach(el => el.remove());
    }
}

class SoundManager{
    static #tracks ={
        mainTheme: new Audio("./audio/DreamAria.mp3"),
        openTheDoor: new Audio("./audio/Flash.mp3"),
        gameTheme: new Audio("./audio/Leisure.mp3"),
    }
    static LoadSound() {
        for (const key in this.#tracks) {
            const a = this.#tracks[key];
            a.preload = 'auto';
            a.load();
        }
        console.log("Sound loaded!");
    }
    static playMainTheme() {
        const ost= this.#tracks.mainTheme;
        ost.loop = true;
        ost.currentTime = 1.2;
        ost.play();
        console.log("Started playing main theme")
    }
    static stopMainTheme() {
        const ost = this.#tracks.mainTheme;
        ost.pause();
        console.log("Stopped playing main theme")
    }
    static throwFlash(){
        const flash = this.#tracks.openTheDoor.cloneNode();
        flash.currentTime = 0.9;
        flash.play();
        console.log("Flash sound")

        setTimeout(() => {
            flash.pause();
            flash.remove();
        }, 2500)
    }
    static playGameTheme(){
        const ost = this.#tracks.gameTheme;
        ost.loop = true;
        ost.currentTime = 0;
        ost.play();
        console.log("Started playing game theme");
    }
    static stopGameTheme() {
        const ost = this.#tracks.gameTheme;
        ost.pause();
        console.log("Stopped playing game theme");
    }
}

class VideoManager{
    static #clips = {
        OpenTheDoor: (() => {
            const v = document.createElement('video');
            v.src = "./video/OpenGate.mp4";
            v.preload = "auto";
            return v;
        })(),
        Dialog: (() => {
            const v = document.createElement('video');
            v.src = "./video/Dialog.mp4";
            v.preload = "auto";
            return v;
        })()
    };

    static LoadAllVideo() {
        for (const key in this.#clips) {
            const v = this.#clips[key];
            v.preload = 'auto';
            v.load();
        }
        console.log("All videos loaded!");
    }

    static playFirstClip() {
        const video = this.#clips.OpenTheDoor;
        const v = video.cloneNode(true);

        v.classList.add('video')
        v.playsInline = true;
        v.controls = false;
        v.autoplay = true;

        document.body.appendChild(v);

        v.addEventListener('ended', () => {
            v.pause();
            v.remove();
        });
    }

    static playDialogClip() {
        const video = this.#clips.Dialog;
        const v = video.cloneNode(true);

        v.classList.add('video');
        v.playsInline = true;
        v.controls = false;
        v.autoplay = true;
        v.loop = true;

        v.id = 'DialogClip';
        document.body.appendChild(v);
        console.log("Started dialog clip")
    }

    static stopDialog() {
        const v = document.getElementById('DialogClip');
        if (!v) return;

        v.pause();
        v.remove();
        console.log('Stopped dialog clip');
    }
}

const iconAssets = [
    { type: 'image', url: './images/1.svg' },
    { type: 'image', url: './images/2.svg' },
    { type: 'image', url: './images/3.svg' },
    { type: 'image', url: './images/4.svg' },
    { type: 'image', url: './images/5.svg' },
    { type: 'image', url: './images/6.svg' },
    { type: 'image', url: './images/7.svg' }
];

const otherAssets = [
    { type: 'audio', url: './audio/DreamAria.mp3' },
    { type: 'audio', url: './audio/Flash.mp3' },
    { type: 'audio', url: './audio/Leisure.mp3' },
    { type: 'video', url: './video/OpenGate.mp4' },
    { type: 'video', url: './video/Dialog.mp4' }
];


function updateIconsByProgress(progress) {
    const icons = document.querySelectorAll('#load-content-screen .colored-icon');
    const count = icons.length;
    if (!count) return;

    const perIcon = 1 / count;

    icons.forEach((icon, index) => {
        const start = perIcon * index;
        const end = perIcon * (index + 1);

        let local;
        if (progress <= start) {
            local = 0;
        } else if (progress >= end) {
            local = 1;
        } else {
            local = (progress - start) / perIcon;
        }

        const rightCut = 100 - local * 100;
        icon.style.clipPath = `inset(0 ${rightCut}% 0 0)`;
    });
}

async function startLoading() {
    await preloadAllAssetsWithProgress((progress) => {
        const clamped = Math.min(1, Math.max(0, progress || 0));
        updateIconsByProgress(clamped);
    });

    LoadContentScreen.exit();
    SceneManager.change(FirstLoadScreen);
}


async function preloadGroup(assets, onGroupProgress) {
    const count = assets.length;
    if (!count) {
        onGroupProgress(1);
        return;
    }

    const perAsset = 1 / count;
    const assetProgress = new Array(count).fill(0);

    await Promise.all(
        assets.map((asset, index) =>
            downloadWithProgress(asset.url, (p) => {
                assetProgress[index] = p; // 0..1
                const sum = assetProgress.reduce((a, b) => a + b, 0);
                const groupProgress = sum / count; // 0..1
                onGroupProgress(groupProgress);
            })
        )
    );

    onGroupProgress(1);
}

async function preloadAllAssetsWithProgress(onOverallProgress) {
    await preloadGroup(otherAssets, (p) => {
        onOverallProgress(p);
    });

    onOverallProgress(1);
}

async function downloadWithProgress(url, onProgress) {
    const response = await fetch(url);
    const reader = response.body.getReader();

    const total = parseInt(response.headers.get('Content-Length') || '0', 10);
    let loaded = 0;

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        loaded += value.byteLength;

        let p = 0;
        if (total > 0) {
            p = loaded / total;
        }
        onProgress(p);
    }
    onProgress(1);
}



document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('mouseup',  (e) => SceneManager.handleClick(e));
    window.addEventListener('keydown', (e) => SceneManager.handleKeydown(e));

    SceneManager.change(LoadContentScreen);

    startLoading();
});