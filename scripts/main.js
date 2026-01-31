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
            const path = `./images/${i}.svg`;
            const src = getCachedUrl(path);

            icons += `
          <div class="icon-wrapper">
            <img class="gray-icon" src="${src}" />
            <img class="icon colored-icon" src="${src}" />
          </div>
        `;
        }

        div.className = 'load-content-screen';
        div.innerHTML = icons;

        document.body.appendChild(div);
    }
,
    exit() {
        document.querySelectorAll(".load-content-screen").forEach(screen => screen.remove());
    }
};

const FirstLoadScreen = {
    enter() {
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
        div.src= getCachedUrl('./images/Gate.png');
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
            SceneManager.change(Gacha);
        }, 18000)
    },
    exit() {

        document.querySelectorAll('.black-screen').forEach(el => el.remove());
    }
}

const Gacha = {
    button: null,
    back: null,
    fiveStar: 0,
    fourStar: 0,
    pityToFive: 90, // сколько попыток до гарантированной 5*

    enter() {
        this.back = document.createElement('img');
        this.back.src = getCachedUrl('./images/GachaBackground.png');
        this.back.style.filter = "blur(2px)";
        this.back.id = 'GachaBack';
        document.body.appendChild(this.back);

        this.button = document.createElement('div');
        this.button.textContent = 'Крутка';
        this.button.className = 'button';
        this.button.addEventListener('click', this.onRoll.bind(this));
        document.body.appendChild(this.button);

        this.counterEl = document.createElement('div');
        this.counterEl.id = 'pityCounter';
        this.counterEl.textContent = `До гарантированной 5★: ${this.pityToFive}`;
        document.body.appendChild(this.counterEl);
    },

    exit() {
        if (this.button) {
            this.button.removeEventListener('click', this.onRoll);
            this.button.remove();
        }
        this.button = null;

        const back = document.getElementById('GachaBack');
        if (back) back.remove();

        const pity = document.getElementById('pityCounter');
        if (pity) pity.remove();
    },

    updatePityDisplay() {
        if (this.counterEl) {
            this.counterEl.textContent = `До гарантированной 5★: ${this.pityToFive}`;
        }
    },

    onRoll() {
        // блокируем спам пока идёт анимация
        if (this._rolling) return;
        this._rolling = true;

        let gotFive = false;

        // pity: если это последний ролл до гаранта — сразу 5*
        if (this.pityToFive <= 1) {
            gotFive = true;
        } else {
            // 8 независимых тиков по 8%
            for (let i = 0; i < 8; i++) {
                const r = Math.random();
                if (r < 0.08) {
                    gotFive = true;
                    break;
                }
            }
        }

        if (gotFive) {
            this.pityToFive = 90;      // сброс pity
            this.updatePityDisplay();
            SceneManager.change(FiveStarScene);
        } else {
            this.pityToFive = Math.max(1, this.pityToFive - 1); // не даём уйти в 0, чтобы отработал гарант
            this.updatePityDisplay();
            SceneManager.change(FourStarScene);
        }
    }
};

const FiveStarScene = {
    _skipped: false,

    enter() {
        this._skipped = false;

        const div = document.createElement('div');
        div.id = 'fiveStarAnim';
        div.className = 'five-star-anim';
        div.textContent = '★★★★★';
        document.body.appendChild(div);

        // по таймеру, если игрок не кликнул
        this._timeoutId = setTimeout(() => {
            this.gotoResult();
        }, 2000);

        // по клику мышью — мгновенный переход
        this._clickHandler = () => {
            this.gotoResult();
        };
        window.addEventListener('mouseup', this._clickHandler);
    },

    gotoResult() {
        if (this._skipped) return;
        this._skipped = true;

        if (this._timeoutId) {
            clearTimeout(this._timeoutId);
            this._timeoutId = null;
        }
        window.removeEventListener('mouseup', this._clickHandler);
        SceneManager.change(ResultCardsScene.create(true));
    },

    exit() {
        const el = document.getElementById('fiveStarAnim');
        if (el) el.remove();
        if (this._timeoutId) {
            clearTimeout(this._timeoutId);
            this._timeoutId = null;
        }
        if (this._clickHandler) {
            window.removeEventListener('mouseup', this._clickHandler);
            this._clickHandler = null;
        }
    }
};

const FourStarScene = {
    _skipped: false,

    enter() {
        this._skipped = false;

        const div = document.createElement('div');
        div.id = 'fourStarAnim';
        div.className = 'four-star-anim';
        div.textContent = '★★★★';
        document.body.appendChild(div);

        this._timeoutId = setTimeout(() => {
            this.gotoResult();
        }, 1500);

        this._clickHandler = () => {
            this.gotoResult();
        };
        window.addEventListener('mouseup', this._clickHandler);
    },

    gotoResult() {
        if (this._skipped) return;
        this._skipped = true;

        if (this._timeoutId) {
            clearTimeout(this._timeoutId);
            this._timeoutId = null;
        }
        window.removeEventListener('mouseup', this._clickHandler);
        SceneManager.change(ResultCardsScene.create(false));
    },

    exit() {
        const el = document.getElementById('fourStarAnim');
        if (el) el.remove();
        if (this._timeoutId) {
            clearTimeout(this._timeoutId);
            this._timeoutId = null;
        }
        if (this._clickHandler) {
            window.removeEventListener('mouseup', this._clickHandler);
            this._clickHandler = null;
        }
    }
};

const ResultCardsScene = {
    isFivePull: false,
    cards: [],
    index: 0,
    container: null,
    _clickHandler: null,

    create(isFivePull) {
        const scene = Object.assign({}, ResultCardsScene);
        scene.isFivePull = isFivePull;
        scene.cards = [];
        scene.index = 0;
        scene.container = null;
        scene._clickHandler = null;
        return scene;
    },

    enter() {
        this.container = document.createElement('div');
        this.container.id = 'cardsContainer';
        this.container.className = 'cards-container';
        document.body.appendChild(this.container);

        this.generateCards();
        this.showNextCard(); // показываем первую карту

        // по каждому клику мыши переходим к следующей
        this._clickHandler = () => {
            this.showNextCard();
        };
        window.addEventListener('mouseup', this._clickHandler);
    },

    exit() {
        if (this.container) {
            this.container.remove();
            this.container = null;
        }
        if (this._clickHandler) {
            window.removeEventListener('mouseup', this._clickHandler);
            this._clickHandler = null;
        }
    },

    generateCards() {
        const threeStarPool = [
            './images/3_1.webp',
            './images/3_2.webp',
            './images/3_3.webp',
            './images/3_4.webp',
            './images/3_5.webp',
        ];
        const fourStarPool = [
            './images/4_1.webp',
            './images/4_2.webp',
            './images/4_3.webp',
        ];
        const fiveStarPool = [
            './images/cards/5_1.png'
        ];

        for (let i = 0; i < 10; i++) {
            const r = Math.random();
            if (r < 0.8) {
                const idx = Math.floor(Math.random() * threeStarPool.length);
                this.cards.push({ rarity: 3, url: threeStarPool[idx] });
            } else {
                const idx = Math.floor(Math.random() * fourStarPool.length);
                this.cards.push({ rarity: 4, url: fourStarPool[idx] });
            }
        }

        if (this.isFivePull) {
            const idx = Math.floor(Math.random() * 10);
            const fidx = Math.floor(Math.random() * fiveStarPool.length);
            this.cards[idx] = { rarity: 5, url: fiveStarPool[fidx] };
        } else {
            const has4 = this.cards.some(c => c.rarity >= 4);
            if (!has4) {
                const idx = Math.floor(Math.random() * 10);
                const fidx = Math.floor(Math.random() * fourStarPool.length);
                this.cards[idx] = { rarity: 4, url: fourStarPool[fidx] };
            }
        }
    },

    showNextCard() {
        if (!this.container) return;

        if (this.index >= this.cards.length) {
            // закончили десятку → возвращаемся в гачу и разрешаем новую крутку
            Gacha._rolling = false;
            SceneManager.change(Gacha);
            return;
        }

        const card = this.cards[this.index];
        this.index++;

        this.container.innerHTML = '';

        const img = document.createElement('img');
        img.className = 'card';
        img.src = getCachedUrl(card.url);

        if (card.rarity === 4) {
            img.classList.add('card-4');
        } else if (card.rarity === 5) {
            img.classList.add('card-5');
        } else {
            img.classList.add('card-3');
        }

        this.container.appendChild(img);
    }
};


class SoundManager{
    static #tracks ={
        mainTheme: new Audio(),
        openTheDoor: new Audio(),
        gameTheme: new Audio(),
    }

    static initFromCache() {
        this.#tracks.mainTheme.src   = getCachedUrl('./audio/DreamAria.mp3');
        this.#tracks.openTheDoor.src = getCachedUrl('./audio/Flash.mp3');
        this.#tracks.gameTheme.src   = getCachedUrl('./audio/Leisure.mp3');

        for (const key in this.#tracks) {
            const a = this.#tracks[key];
            a.preload = 'auto';
            a.load();
        }
        console.log("Sound loaded from cache!");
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
        OpenTheDoor: document.createElement('video'),
        Dialog: document.createElement('video')
    };

    static initFromCache() {
        const open = this.#clips.OpenTheDoor;
        open.src = getCachedUrl('./video/OpenGate.webm');
        open.preload = 'auto';
        open.load();

        const dialog = this.#clips.Dialog;
        dialog.src = getCachedUrl('./video/Dialog.webm');
        dialog.preload = 'auto';
        dialog.load();

        console.log("All videos loaded from cache!");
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


const assetCache = new Map();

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
    { type: 'image', url: './images/Gate.png' },
    { type: 'image', url: './images/GachaBackground.png' },
    { type: 'image', url: './images/cursor.cur' },
    { type: 'audio', url: './audio/DreamAria.mp3' },
    { type: 'audio', url: './audio/Flash.mp3' },
    { type: 'audio', url: './audio/Leisure.mp3' },
    { type: 'video', url: './video/OpenGate.webm' },
    { type: 'video', url: './video/Dialog.webm' }
];

function getCachedUrl(url) {
    const record = assetCache.get(url);
    if (!record) return url;

    if (!record.objectUrl) {
        record.objectUrl = URL.createObjectURL(record.blob);
    }
    return record.objectUrl;
}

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
    await preloadGroup(iconAssets, () => {});

    await preloadAllAssetsWithProgress((progress) => {
        const clamped = Math.min(1, Math.max(0, progress || 0));
        updateIconsByProgress(clamped);
    });
    SoundManager.initFromCache();
    VideoManager.initFromCache();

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
    const cached = assetCache.get(url);
    if (cached) {
        onProgress(1);
        return cached;
    }

    const response = await fetch(url);
    const reader = response.body.getReader();

    const total = parseInt(response.headers.get('Content-Length') || '0', 10);
    let loaded = 0;
    const chunks = [];

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        loaded += value.byteLength;
        chunks.push(value);

        let p = 0;
        if (total > 0) {
            p = loaded / total;
        }
        onProgress(p);
    }
    onProgress(1);

    const blob = new Blob(chunks);
    const record = { blob, objectUrl: null };
    assetCache.set(url, record);
    return record;
}


document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('mouseup',  (e) => SceneManager.handleClick(e));
    window.addEventListener('keydown', (e) => SceneManager.handleKeydown(e));

    SceneManager.change(LoadContentScreen);

    startLoading();
});