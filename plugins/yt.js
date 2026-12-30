const { command, bot } = require('../lib');
const ytdl = require('ytdl-core');
const ytSearch = require('yt-search');
const { generateWAMessageFromContent } = require('@whiskeysockets/baileys');

bot({
  pattern: 'yts',
  category: 'downloader',
  desc: 'Search and download YouTube videos with interactive buttons',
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

    // Interactive buttons message payload
    const interactiveMessage = generateWAMessageFromContent(
      message.remoteJid,
      {
        viewOnceMessage: {
          message: {
            listMessage: {
              title: `*${title}*`,
              description: '*آپ کی تلاش سے متعلقہ ویڈیو:*',
              buttonText: '*ڈاؤن لوڈ کا انتخاب کریں*'،
              footerText: '*ماسٹر بوٹ ڈاؤنلوڈر*'،
              listType: 1,
              sections: [
                {
                  title: 'ڈاؤن لوڈ فارمیٹ',
                  rows: [
                    {
                      title: 'آڈیو (MP3)',
                      description: 'صرف آڈیو فائل ڈاؤن لوڈ کریں',
                      rowId: `yts_audio|${url}|${title}`,
                    },
                    {
                      title: 'ویڈیو (MP4)',
                      description: 'اعلیٰ کوالٹی ویڈیو ڈاؤن لوڈ کریں',
                      rowId: `yts_video|${url}|${title}`,
                    },
                    {
                      title: 'ڈاکومنٹ (Document)',
                      description: 'فائل کی صورت میں ڈاؤن لوڈ کریں',
                      rowId: `yts_doc|${url}|${title}`,
                    },
                  ],
                },
              ],
            },
          },
        },
      },
      {}
    );

    await message.client.relayMessage(
      message.remoteJid,
      interactiveMessage.message,
      { messageId: interactiveMessage.key.id }
    );
  } catch (error) {
    console.error(error);
    message.reply('*ویڈیو تلاش کرنے میں ناکامی ہوئی!*');
  }
});
