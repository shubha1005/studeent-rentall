const express = require("express");
const router = express.Router();
const ejs = require("ejs");
const path = require("path");
const pdf = require("html-pdf"); // or puppeteer/pdfkit
const moment = require("moment");

router.post("/generate", async (req, res) => {
  try {
    console.log("📩 Incoming contract data:", req.body);

    const templatePath = path.join(__dirname, "../templates/contract_template.ejs");

    // ✅ Render HTML from EJS template
    const html = await ejs.renderFile(templatePath, { data: req.body, moment });

    // ✅ Generate PDF
    pdf.create(html).toBuffer((err, buffer) => {
      if (err) {
        console.error("❌ PDF error:", err);
        return res.status(500).send("PDF generation error");
      }

      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": "inline; filename=contract.pdf",
      });
      res.send(buffer);
    });
  } catch (err) {
    console.error("❌ Contract route error:", err);
    res.status(500).send("Server error");
  }
});

module.exports = router;



// // routes/contract.js
// const express = require("express");
// const router = express.Router();
// const ejs = require("ejs");
// const path = require("path");
// const pdf = require("html-pdf"); // ya puppeteer/pdfkit jo tum use kar rahe ho
// const moment = require("moment");

// router.post("/generate", async (req, res) => {
//   try {
//     console.log("📩 Incoming data:", req.body);

//     const templatePath = path.join(__dirname, "../templates/contract_template.ejs");

//     // render HTML with EJS
//     const html = await ejs.renderFile(templatePath, { data: req.body, moment });

//     // generate PDF
//     pdf.create(html).toBuffer((err, buffer) => {
//       if (err) {
//         console.error("PDF generation error:", err);
//         return res.status(500).send("PDF error");
//       }

//       res.set({
//         "Content-Type": "application/pdf",
//         "Content-Disposition": "inline; filename=contract.pdf",
//       });
//       res.send(buffer);
//     });
//   } catch (err) {
//     console.error("Contract error:", err);
//     res.status(500).send("Server error");
//   }
// });

// module.exports = router;





// // server/routes/contract.js
// const express = require("express");
// const router = express.Router();
// const puppeteer = require("puppeteer");
// const ejs = require("ejs");
// const path = require("path");
// const fs = require("fs");
// const nodemailer = require("nodemailer");
// // optional: Contract model if you want to save
// const Contract = require("../models/Contract");

// require("dotenv").config();

// const transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
// });

// /**
//  * POST /api/contract/generate
//  * body: {
//  *  landlord: { name, email },
//  *  tenant: { name, email },
//  *  property: { title, address, rent, id },
//  *  startDate, endDate, deposit, paymentSchedule, clauses,
//  *  signatureDataUrl  // base64 PNG from frontend signature canvas
//  * }
//  */
// router.post("/generate", async (req, res) => {
//   try {
//     const payload = req.body;

//     // Basic validation
//     if (!payload.landlord || !payload.tenant || !payload.property || !payload.startDate) {
//       return res.status(400).json({ msg: "Missing required contract fields" });
//     }

//     // 1) Render HTML using EJS template
//     const templatePath = path.join(__dirname, "../templates/contract_template.ejs");
//     const html = await ejs.renderFile(templatePath, { data: payload, moment: require("moment") });

//     // 2) Launch puppeteer and render PDF
//     const browser = await puppeteer.launch({ args: ["--no-sandbox","--disable-setuid-sandbox"] });
//     const page = await browser.newPage();
//     await page.setContent(html, { waitUntil: "networkidle0" });

//     const pdfBuffer = await page.pdf({
//       format: "A4",
//       printBackground: true,
//       margin: { top: "20px", bottom: "20px", left: "20px", right: "20px" }
//     });

//     await browser.close();

//     // Optional: save PDF on disk or DB
//     // const filename = `contract_${Date.now()}.pdf`;
//     // fs.writeFileSync(path.join(__dirname, "../storage", filename), pdfBuffer);

//     // Optional: store metadata in DB
//     // await Contract.create({ landlordEmail: payload.landlord.email, tenantEmail: payload.tenant.email, propertyId: payload.property.id, filePath: filename, createdAt: new Date() });

//     // Optional: email PDF to both parties
//     if (payload.sendEmail) {
//       const mail = {
//         from: `"Student Rental" <${process.env.EMAIL_USER}>`,
//         to: `${payload.landlord.email}, ${payload.tenant.email}`,
//         subject: `Rental Contract — ${payload.property.title}`,
//         text: `Please find attached the rental agreement for ${payload.property.title}.`,
//         attachments: [{ filename: `rental_contract.pdf`, content: pdfBuffer }]
//       };
//       await transporter.sendMail(mail);
//     }

//     // Return PDF buffer directly (download/open)
//     res.set({
//       "Content-Type": "application/pdf",
//       "Content-Length": pdfBuffer.length,
//       "Content-Disposition": `attachment; filename="rental_contract.pdf"`
//     });
//     return res.send(pdfBuffer);

//   } catch (err) {
//     console.error("Contract generate error:", err);
//     res.status(500).json({ msg: "Server error", error: err.message });
//   }
// });

// module.exports = router;
