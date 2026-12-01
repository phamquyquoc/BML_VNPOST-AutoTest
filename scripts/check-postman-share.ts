import axios from 'axios';
import * as fs from 'fs';

async function checkShare() {
  const collectionUid = '40467186-27d41768-8f46-4af2-8da2-ea390fcc9293';
  const postmanUrl = `https://joint-operations-geologist-89156624-s-team.postman.co/workspace/My-Workspace~49ded1c9-46cb-46a9-810d-25053d48060f/collection/${collectionUid}?action=share&source=copy-link&creator=40467186`;

  console.log('Fetching Postman share page...');
  try {
    const res = await axios.get(postmanUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });

    const html = res.data.toString();
    console.log('Page loaded, length:', html.length);
    fs.writeFileSync('scripts/postman_share_page.html', html, 'utf-8');

    // Tìm các chuỗi JSON hoặc data bootstrap
    const matches = html.match(/https?:\/\/[^\s"']+inquiry[^\s"']*/gi) || [];
    console.log('Found inquiry URLs in HTML:', matches);
  } catch (err: any) {
    console.error('Error fetching share page:', err.message);
  }
}

checkShare();
