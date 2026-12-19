document.addEventListener('DOMContentLoaded', () => {
  const API_URL = 'https://hp-api.onrender.com/api/characters';
  const STORAGE_KEY = 'hp_liked_characters_v1';

  // Цвета факультетов для заглушки, если у персонажа нет фото
  const HOUSE_COLORS = {
    Gryffindor: ['#740001', '#ae0001'],
    Slytherin: ['#1a472a', '#2a623d'],
    Ravenclaw: ['#0e1a40', '#222f5b'],
    Hufflepuff: ['#92400e', '#d97706'],
    default: ['#334155', '#475569'],
  };

  // Резервный список персонажей (на случай отсутствия интернета или сбоя API)
  const FALLBACK_CHARACTERS = [
    {
      id: 'hermione-granger',
      name: 'Hermione Granger',
      actor: 'Emma Watson',
      gender: 'female',
      house: 'Gryffindor',
      wand: { core: 'dragon heartstring' },
      alive: true,
      image: '',
    },
    {
      id: 'draco-malfoy',
      name: 'Draco Malfoy',
      actor: 'Tom Felton',
      gender: 'male',
      house: 'Slytherin',
      wand: { core: 'unicorn tail-hair' },
      alive: true,
      image: '',
    },
    {
      id: 'harry-potter',
      name: 'Harry Potter',
      actor: 'Daniel Radcliffe',
      gender: 'male',
      house: 'Gryffindor',
      wand: { core: 'phoenix feather' },
      alive: true,
      image: '',
    },
    {
      id: 'ron-weasley',
      name: 'Ron Weasley',
      actor: 'Rupert Grint',
      gender: 'male',
      house: 'Gryffindor',
      wand: { core: 'unicorn tail-hair' },
      alive: true,
      image: '',
    },
    {
      id: 'severus-snape',
      name: 'Severus Snape',
      actor: 'Alan Rickman',
      gender: 'male',
      house: 'Slytherin',
      wand: { core: 'dragon heartstring' },
      alive: false,
      image: '',
    },
    {
      id: 'luna-lovegood',
      name: 'Luna Lovegood',
      actor: 'Evanna Lynch',
      gender: 'female',
      house: 'Ravenclaw',
      wand: { core: '' },
      alive: true,
      image: '',
    },
    {
      id: 'cho-chang',
      name: 'Cho Chang',
      actor: 'Katie Leung',
      gender: 'female',
      house: 'Ravenclaw',
      wand: { core: '' },
      alive: true,
      image: '',
    },
    {
      id: 'cedric-diggory',
      name: 'Cedric Diggory',
      actor: 'Robert Pattinson',
      gender: 'male',
      house: 'Hufflepuff',
      wand: { core: 'unicorn tail-hair' },
      alive: false,
      image: '',
    },
    {
      id: 'nymphadora-tonks',
      name: 'Nymphadora Tonks',
      actor: 'Natalia Tena',
      gender: 'female',
      house: 'Hufflepuff',
      wand: { core: '' },
      alive: false,
      image: '',
    },
    {
      id: 'bellatrix-lestrange',
      name: 'Bellatrix Lestrange',
      actor: 'Helena Bonham Carter',
      gender: 'female',
      house: 'Slytherin',
      wand: { core: 'dragon heartstring' },
      alive: false,
      image: '',
    },
    {
      id: 'minerva-mcgonagall',
      name: 'Minerva McGonagall',
      actor: 'Maggie Smith',
      gender: 'female',
      house: 'Gryffindor',
      wand: { core: 'dragon heartstring' },
      alive: true,
      image: '',
    },
    {
      id: 'neville-longbottom',
      name: 'Neville Longbottom',
      actor: 'Matthew Lewis',
      gender: 'male',
      house: 'Gryffindor',
      wand: { core: 'unicorn tail-hair' },
      alive: true,
      image: '',
    },
  ];

  // DOM-элементы
  const backBtn = document.getElementById('back-btn');
  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');
  const controls = document.getElementById('controls');
  const searchInput = document.getElementById('search-input');
  const houseSelect = document.getElementById('house-select');
  const statusText = document.getElementById('status-text');
  const cardsGrid = document.getElementById('cards-grid');
  const emptyState = document.getElementById('empty-state');
  const showLikedBtn = document.getElementById('show-liked-btn');
  const likedCountEl = document.getElementById('liked-count');

  // Состояние приложения
  let characters = [];
  let showOnlyLiked = false;
  let likedIds = loadLikedIds();

  function loadLikedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function saveLikedIds() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...likedIds]));
    } catch {
      // Игнорируем, если localStorage недоступен
    }
  }

  function getCharacterId(char) {
    return char.id || `${char.name}-${char.actor}`.toLowerCase().replace(/\s+/g, '-');
  }

  // Генерируем аккуратную SVG-заглушку с инициалами и цветом факультета
  function createFallbackAvatar(name, house) {
    const [c1, c2] = HOUSE_COLORS[house] || HOUSE_COLORS.default;
    const initials = name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || '')
      .join('')
      .toUpperCase();

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}"/>
            <stop offset="100%" stop-color="${c2}"/>
          </linearGradient>
        </defs>
        <rect width="400" height="260" fill="url(#bg)"/>
        <text x="200" y="138" text-anchor="middle" fill="#ffffff" opacity="0.92" font-family="Arial, sans-serif" font-size="68" font-weight="700">${initials}</text>
        <text x="200" y="182" text-anchor="middle" fill="#ffffff" opacity="0.65" font-family="Arial, sans-serif" font-size="18">${house || 'Hogwarts'}</text>
      </svg>
    `.trim();
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  // Создаём SVG-сердце для кнопки лайка
  function createHeartSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'heart-svg');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute(
      'd',
      'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
    );
    svg.append(path);
    return svg;
  }

  function updateLikedBadge() {
    const count = likedIds.size;
    likedCountEl.textContent = count;
    likedCountEl.hidden = count === 0;
  }

  function createCharacterCard(char) {
    const id = getCharacterId(char);
    const isLiked = likedIds.has(id);

    const card = document.createElement('article');
    card.className = 'character-card';

    const imageWrap = document.createElement('div');
    imageWrap.className = 'card-image-wrap';

    const img = document.createElement('img');
    img.className = 'card-image';
    img.alt = char.name;
    img.loading = 'lazy';
    const fallbackSrc = createFallbackAvatar(char.name, char.house);
    img.src = char.image || fallbackSrc;
    img.addEventListener('error', () => {
      if (img.src !== fallbackSrc) {
        img.src = fallbackSrc;
      }
    });

    const likeBtn = document.createElement('button');
    likeBtn.type = 'button';
    likeBtn.className = isLiked ? 'like-btn liked' : 'like-btn';
    likeBtn.setAttribute('aria-label', isLiked ? `Unlike ${char.name}` : `Like ${char.name}`);
    likeBtn.append(createHeartSvg());

    likeBtn.addEventListener('click', () => {
      if (likedIds.has(id)) {
        likedIds.delete(id);
      } else {
        likedIds.add(id);
      }
      saveLikedIds();
      updateLikedBadge();
      render();
    });

    imageWrap.append(img, likeBtn);

    const body = document.createElement('div');
    body.className = 'card-body';

    const nameEl = document.createElement('h2');
    nameEl.className = 'card-name';
    nameEl.textContent = char.name;

    const actorEl = document.createElement('p');
    actorEl.className = 'card-meta';
    actorEl.textContent = `Actor: ${char.actor || 'unknown'}`;

    const genderEl = document.createElement('p');
    genderEl.className = 'card-meta';
    genderEl.textContent = `Gender: ${char.gender || 'unknown'}`;

    const houseEl = document.createElement('p');
    houseEl.className = 'card-meta';
    houseEl.textContent = `House: ${char.house || 'unknown'}`;

    const wandCore = char.wand && char.wand.core ? char.wand.core : 'unknown';
    const wandEl = document.createElement('p');
    wandEl.className = 'card-meta';
    wandEl.textContent = `Wand core: ${wandCore}`;

    const aliveEl = document.createElement('p');
    aliveEl.className = 'card-meta';
    aliveEl.textContent = `Alive: ${char.alive ? 'yes' : 'no'}`;

    body.append(nameEl, actorEl, genderEl, houseEl, wandEl, aliveEl);
    card.append(imageWrap, body);
    return card;
  }

  function updateHeaderMode() {
    if (showOnlyLiked) {
      backBtn.hidden = false;
      controls.hidden = true;
      showLikedBtn.hidden = true;
      pageTitle.textContent = 'Liked ones';
      pageSubtitle.textContent = 'Your favorite characters from the Harry Potter universe.';
    } else {
      backBtn.hidden = true;
      controls.hidden = false;
      showLikedBtn.hidden = false;
      pageTitle.textContent = 'Harry Potter';
      pageSubtitle.textContent = 'View all characters from the Harry Potter universe.';
    }
  }

  function render() {
    updateHeaderMode();
    cardsGrid.innerHTML = '';

    const query = searchInput.value.trim().toLowerCase();
    const selectedHouse = houseSelect.value;

    const list = characters.filter((char) => {
      const id = getCharacterId(char);

      if (showOnlyLiked) {
        return likedIds.has(id);
      }

      const matchesHouse = !selectedHouse || char.house === selectedHouse;
      const matchesQuery =
        !query ||
        (char.name && char.name.toLowerCase().includes(query)) ||
        (char.actor && char.actor.toLowerCase().includes(query));

      return matchesHouse && matchesQuery;
    });

    if (list.length === 0) {
      statusText.textContent = '';
      emptyState.textContent = showOnlyLiked
        ? 'No liked characters yet. Click the heart icon on any card!'
        : 'No characters found matching your filters.';
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    statusText.textContent = showOnlyLiked
      ? `${list.length} liked character(s)`
      : `Showing ${list.length} character(s)`;

    const fragment = document.createDocumentFragment();
    list.forEach((char) => fragment.append(createCharacterCard(char)));
    cardsGrid.append(fragment);
  }

  // Слушатели событий
  searchInput.addEventListener('input', render);
  houseSelect.addEventListener('change', render);

  showLikedBtn.addEventListener('click', () => {
    showOnlyLiked = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    render();
  });

  backBtn.addEventListener('click', () => {
    showOnlyLiked = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    render();
  });

  // Загрузка персонажей из публичного Harry Potter API с резервом
  async function loadCharacters() {
    statusText.textContent = 'Loading characters...';

    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();

      // Показываем в первую очередь персонажей с фото, чтобы каталог выглядел как в макете
      const withImages = data.filter((char) => Boolean(char.image));
      characters = withImages.length > 0 ? withImages : data;
    } catch {
      characters = FALLBACK_CHARACTERS;
    }

    updateLikedBadge();
    render();
  }

  loadCharacters();
});
