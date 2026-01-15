const http = require('http');
const path = require('path');
const fs = require('fs');

const server = http.createServer((req, res) => {

  // API route
  if (req.url === '/api/users') {
    const users = [
      { name: 'Bob Smith', age: 40 },
      { name: 'John Doe', age: 30 }
    ];
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(users));
  }

  // Map URLs to files
  let filePath = path.join(__dirname, 'public'); // Starts building the path to the public folder  __dirname = the folder where server.js lives.

  if (req.url === '/') { // loads http://localhost:5000/ 
    filePath = path.join(filePath, 'index.html'); // Load public/index.html.
  } else if (path.extname(req.url)) {
    // If URL has an extension (like .css, .js, .png), serve it directly
    filePath = path.join(filePath, req.url);
  } else {
    // Otherwise, assume it's an HTML page like /about -> about.html or other
    filePath = path.join(filePath, req.url + '.html');
  }

  // Get extension and set content type
  const extname = path.extname(filePath);
  let contentType = 'text/html';

  switch (extname) {
    case '.js':
      contentType = 'text/javascript';
      break;
    case '.css':
      contentType = 'text/css';
      break;
    case '.json':
      contentType = 'application/json';
      break;
    case '.png':
      contentType = 'image/png';
      break;
    case '.jpg':
    case '.jpeg':
      contentType = 'image/jpeg';
      break;
  }

  // Read and serve file
  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        // Page not found
        fs.readFile(path.join(__dirname, 'public', '404.html'), (err404, content404) => {
          res.writeHead(404, { 'Content-Type': 'text/html' });
          res.end(content404, 'utf8');
        });
      } else {
        // Server error
        res.writeHead(500);
        res.end(`Server Error: ${err.code}`);
      }
    } else {
      // Serve content
      const textTypes = ['.html', '.css', '.js', '.json'];
      res.writeHead(200, { 'Content-Type': contentType });
      if (textTypes.includes(extname)) {
        res.end(content, 'utf8');
      } else {
        res.end(content);
      }
    }
  });

});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
