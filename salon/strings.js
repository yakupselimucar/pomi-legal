// Web salonunun arayüz metinleri (tr / en / pt-BR). Sayfa HTML'indeki sabit
// metinler build_blog.py → SALON_UI'dadır.
export const STRINGS = {
  tr: {
    you: 'sen',
    names: ['zeynep', 'mert', 'elif', 'kaan', 'ayşe', 'deniz', 'ece', 'burak', 'selin', 'emre', 'nehir', 'arda', 'irem', 'ozan', 'defne', 'yusuf', 'melis', 'can', 'duru', 'efe', 'lara', 'kerem', 'ada', 'baran', 'sude', 'tuna', 'beren', 'alp', 'nil', 'umut'],
    states: { focus: 'odakta', break: 'molada', paused: 'duraklattı', done: 'az önce bitirdi', idle: 'bugün çalıştı' },
    scene: { min: 'dk', poster: ['ODAK', 'ZAMANI'] },
    loading: 'Salon yükleniyor…', loadFailed: 'Salon yüklenemedi. Sayfayı yenileyip tekrar dene.',
    quiet: 'Salon şu an sakin. Sayacı başlat, ilk masa senin olsun.', unreachable: 'Salondakilere şu an ulaşılamıyor.',
    signIn: 'Giriş yap, gerçek adları gör', signOut: 'Çıkış yap', signingIn: 'Giriş yapılıyor…',
    offline: 'Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.', failed: 'Bir sorun oluştu. Lütfen tekrar dene.',
    loginErrors: { invalid_credentials: 'E-posta veya şifre hatalı.', email_not_confirmed: 'E-posta adresin henüz doğrulanmamış.', over_request_rate_limit: 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.' },
  },
  en: {
    you: 'you',
    names: ['olivia', 'noah', 'emma', 'liam', 'mia', 'leo', 'ava', 'owen', 'ivy', 'ethan', 'ruby', 'lucas', 'nora', 'finn', 'zoe', 'max', 'lily', 'sam', 'ella', 'theo', 'maya', 'jack', 'chloe', 'eli', 'hazel', 'ben'],
    states: { focus: 'focusing', break: 'on a break', paused: 'paused', done: 'just finished', idle: 'studied today' },
    scene: { min: 'min', poster: ['FOCUS', 'TIME'] },
    loading: 'Loading the study hall…', loadFailed: 'The study hall could not load. Refresh the page and try again.',
    quiet: 'The hall is quiet right now. Start the timer and take the first desk.', unreachable: 'Can’t reach the people in the hall right now.',
    signIn: 'Sign in to see real names', signOut: 'Sign out', signingIn: 'Signing in…',
    offline: 'Can’t reach the server. Check your connection and try again.', failed: 'Something went wrong. Please try again.',
    loginErrors: { invalid_credentials: 'Wrong email or password.', email_not_confirmed: 'Your email isn’t confirmed yet.', over_request_rate_limit: 'Too many attempts. Wait a moment and try again.' },
  },
  pt: {
    you: 'você',
    names: ['ana', 'joão', 'maria', 'pedro', 'julia', 'lucas', 'bia', 'gabriel', 'larissa', 'rafa', 'camila', 'mateus', 'sofia', 'davi', 'laura', 'bruno', 'alice', 'caio', 'luiza', 'theo', 'isa', 'enzo', 'clara', 'igor'],
    states: { focus: 'em foco', break: 'em pausa', paused: 'pausaram', done: 'acabaram agora', idle: 'estudaram hoje' },
    scene: { min: 'min', poster: ['HORA DO', 'FOCO'] },
    loading: 'Carregando o salão…', loadFailed: 'O salão não carregou. Atualize a página e tente de novo.',
    quiet: 'O salão está calmo agora. Inicie o timer e pegue a primeira mesa.', unreachable: 'Não foi possível ver quem está no salão agora.',
    signIn: 'Entrar para ver os nomes reais', signOut: 'Sair', signingIn: 'Entrando…',
    offline: 'Não foi possível falar com o servidor. Verifique sua conexão e tente de novo.', failed: 'Algo deu errado. Tente novamente.',
    loginErrors: { invalid_credentials: 'E-mail ou senha incorretos.', email_not_confirmed: 'Seu e-mail ainda não foi confirmado.', over_request_rate_limit: 'Muitas tentativas. Espere um pouco e tente de novo.' },
  },
};
