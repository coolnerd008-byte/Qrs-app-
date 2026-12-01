import https from 'https';

const urls = [
  'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/4/41/St_elevation_infarction.png'
];

for(const url of urls) {
  https.get(url, (res) => {
    console.log(url, res.statusCode);
  });
}
