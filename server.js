const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 3001;

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

const templatesDir = path.join(__dirname, 'public', 'templates');
const templatesIndexPath = path.join(templatesDir, 'index.json');

// Ensure templates directory exists
if (!fs.existsSync(templatesDir)) {
  fs.mkdirSync(templatesDir, { recursive: true });
}

// Save template endpoint
app.post('/api/save-template', (req, res) => {
  const templateData = req.body;
  const templateId = templateData.id;
  const templateFilePath = path.join(templatesDir, `${templateId}.json`);

  // Save the template data to a file
  fs.writeFile(templateFilePath, JSON.stringify(templateData, null, 2), (err) => {
    if (err) {
      console.error('Error saving template file:', err);
      return res.status(500).send('Error saving template file.');
    }

    // Update the templates index
    fs.readFile(templatesIndexPath, 'utf8', (err, data) => {
      let templatesIndex = [];
      if (!err) {
        try {
          templatesIndex = JSON.parse(data);
        } catch (e) {
          console.error('Error parsing templates index:', e);
        }
      }

      const newTemplateEntry = {
        id: templateData.id,
        name: templateData.name,
        designType: templateData.designType,
        preview: templateData.preview,
        path: `/templates/${templateId}.json`,
      };

      // Add or update the template entry
      const existingIndex = templatesIndex.findIndex(t => t.id === templateData.id);
      if (existingIndex > -1) {
        templatesIndex[existingIndex] = newTemplateEntry;
      } else {
        templatesIndex.push(newTemplateEntry);
      }

      fs.writeFile(templatesIndexPath, JSON.stringify(templatesIndex, null, 2), (err) => {
        if (err) {
          console.error('Error saving templates index:', err);
          return res.status(500).send('Error saving templates index.');
        }
        res.status(200).send('Template saved successfully.');
      });
    });
  });
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
