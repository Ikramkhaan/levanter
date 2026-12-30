const { command, bot } = require('../lib');
const ytdl = require('ytdl-core');
const ytSearch = require('yt-search');

bot({
  pattern: 'yts',
  category: 'downloader',
  desc: 'Search and download YouTube videos by title',
  use: '<video title>',
}, async (message, match) => {
  const query = match[1];
  if (!query) return message.reply('*براہ مہربانی تلاش کے لیے ویڈیو کا نام لکھیں!*');

  try {
    message.reply(`*تلاش جاری ہے:* ${query}`);

    const search = await ytSearch(query);
    const video = search.videos[0];
    if (!video) return message.reply('*کوئی ویڈیو نہیں ملی!*');

    const url = video.url;
    const title = video.title;

    message.reply(`*ڈاؤن لوڈ ہو رہا ہے:* ${title}`);

    // اسٹریم بنائیں
    const stream = ytdl(url, { quality: 'highest', filter: 'videoandaudio' });

    // واٹس ایپ پر ویڈیو بھیجیں
    await message.send(stream, {
      caption: `*عنوان:* ${title}`,
      filename: `${title.replace(/[^a-zA-Z0-9]/g, '_')}.mp4`,
      mimetype: 'video/mp4',
    });

  } catch (error) {
    console.error(error);
    message.reply('*ویڈیو ڈاؤن لوڈ کرنے میں ناکامی ہوئی!*');
  }
});
