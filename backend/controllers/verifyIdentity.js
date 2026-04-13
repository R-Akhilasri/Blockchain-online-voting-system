
const Tesseract = require("tesseract.js");
const Jimp = require("jimp");
const QrCode = require("qrcode-reader");

async function readAadhaarQR(imagePath) {
  try {
    const image = await Jimp.read(imagePath);

    return new Promise((resolve) => {
      const qr = new QrCode();

      qr.callback = (err, value) => {
        if (err || !value) {
          console.log("QR not detected");
          return resolve(null);
        }

        try {
          const data = JSON.parse(value.result);
          console.log("QR RAW:", data);
          resolve(data);
        } catch (e) {
          console.log("QR parse failed");
          resolve(null);
        }
      };

      qr.decode(image.bitmap);
    });
  } catch (err) {
    console.log("QR read error:", err);
    return null;
  }
}
function similarity(a, b) {
  let matches = 0;
  const len = Math.min(a.length, b.length);

  for (let i = 0; i < len; i++) {
    if (a[i] === b[i]) matches++;
  }

  return matches / b.length;
}

exports.verifyIdentity = async (req, res) => {
  try {
    const { name, dob, identity } = req.body;

    if (!req.file) {
      return res.status(400).json({
        verified: false,
        message: "ID image is required"
      });
    }

    const imagePath = req.file.path;

    const aadhaarRegex = /^\d{12}$/;
    const voterRegex = /^[A-Z]{3}[0-9]{7}$/;

    let type = "";

    if (aadhaarRegex.test(identity)) {
      type = "aadhaar";
    } else if (voterRegex.test(identity)) {
      type = "voter";
    } else {
      return res.status(400).json({
        verified: false,
        message: "Invalid Aadhaar or Voter ID format"
      });
    }

    // ================= IMAGE PREPROCESSING =================
    const image = await Jimp.read(imagePath);
    // 🔥 FORCE UPSCALE (fix small image issue)
if (image.bitmap.width < 600) {
  image.resize(1200, Jimp.AUTO);   // upscale small images
}
  image.convolute([
  [0, -1, 0],
  [-1, 5, -1],
  [0, -1, 0]
]);
    await image
      .grayscale()
      .contrast(0.8)
      .brightness(0.1)
      .normalize()
      .resize(1200, Jimp.AUTO)
      .writeAsync(imagePath);

    // ================= OCR =================
    const result = await Tesseract.recognize(imagePath, "eng", {
      tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/"
    });

    const rawText = result.data.text;
    const text = rawText.toLowerCase();

    console.log("OCR TEXT:", text);

    // ================= CLEAN TEXT =================
    const cleanText = rawText.toUpperCase().replace(/[^A-Z0-9]/g, "");

    const normalizedText = cleanText
      .replace(/O/g, "0")
      .replace(/I/g, "1")
      .replace(/S/g, "5")
      .replace(/B/g, "8");

    const userID = identity.toUpperCase().replace(/\s/g, "");

    // Convert DOB
    let userDOB = "";
    if (dob && dob.includes("-")) {
      const parts = dob.split("-");
      userDOB = `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    // ================= AADHAAR =================
    if (type === "aadhaar") {
      // 🔥 STEP 1: TRY QR FIRST
  const qrData = await readAadhaarQR(imagePath);

  if (qrData) {
    console.log("QR FOUND:", qrData);

    const qrUID = qrData.uid;
    const qrName = qrData.name.toUpperCase();
    const qrDOB = qrData.dob;

    const userName = name.toUpperCase();
    const userDOB = dob.split("-").reverse().join("/");

    if (qrUID !== identity) {
      return res.status(400).json({
        verified: false,
        message: "Aadhaar number mismatch (QR)"
      });
    }

    if (!qrName.includes(userName.split(" ")[0])) {
      return res.status(400).json({
        verified: false,
        message: "Name mismatch (QR)"
      });
    }

    if (qrDOB !== userDOB) {
      return res.status(400).json({
        verified: false,
        message: "DOB mismatch (QR)"
      });
    }

    return res.json({
      verified: true,
      method: "QR",
      message: "Verified via QR"
    });
  }
      const aadhaarMatch = rawText.match(/\d{4}\s?\d{4}\s?\d{4}/);
      const extractedAadhaar = aadhaarMatch
        ? aadhaarMatch[0].replace(/\s/g, "")
        : null;

      const dobMatch = rawText.match(/\d{2}\/\d{2}\/\d{4}/);
      const extractedDOB = dobMatch ? dobMatch[0] : null;

      // const nameParts = name.toLowerCase().split(" ");
      // const isNameMatch = nameParts.every(part =>
      //   text.includes(part)
      // );
      // 🔹 Aadhaar Name Matching (SMART)
const possibleNames = rawText
  .toUpperCase()
  .match(/[A-Z]{3,}/g) || [];

const userNameParts = name.toUpperCase().split(" ");

let totalScore = 0;

userNameParts.forEach(part => {
  let bestScore = 0;

  for (let word of possibleNames) {
    const s = similarity(word, part);
    if (s > bestScore) bestScore = s;
  }

  console.log(`Aadhaar Matching ${part} →`, bestScore);

  totalScore += bestScore;
});

const avgScore = totalScore / userNameParts.length;

console.log("Aadhaar Avg Score:", avgScore);

// ✅ FINAL CHECK (more flexible)
if (avgScore < 0.4) {
  return res.status(400).json({
    verified: false,
    message: "Name does not match Aadhaar"
  });
}

      if (!extractedAadhaar) {
        return res.status(400).json({
          verified: false,
          message: "Aadhaar number not detected"
        });
      }

      if (extractedAadhaar !== userID) {
        return res.status(400).json({
          verified: false,
          message: "Aadhaar number does not match"
        });
      }

      // if (!isNameMatch) {
      //   return res.status(400).json({
      //     verified: false,
      //     message: "Name does not match Aadhaar"
      //   });
      // }

      if (!extractedDOB) {
        return res.status(400).json({
          verified: false,
          message: "DOB not detected in Aadhaar"
        });
      }

      if (extractedDOB !== userDOB) {
        return res.status(400).json({
          verified: false,
          message: "DOB does not match Aadhaar"
        });
      }
    }

    // ================= VOTER ID =================
   // ================= VOTER ID =================
if (type === "voter") {

  // 🔹 Match last 6 digits
  // 🔹 Extract numbers from OCR
const numberMatches = normalizedText.match(/\d{6,}/g) || [];

const userLast6 = userID.slice(-6);

let idMatchFound = false;

for (let num of numberMatches) {

  // 🔥 SLIDING WINDOW MATCH
  for (let i = 0; i <= num.length - 6; i++) {
    const sub = num.substring(i, i + 6);

    const sim = similarity(sub, userLast6);

    console.log(`Comparing ${sub} with ${userLast6} →`, sim);

    if (sim > 0.7) {   // threshold
      idMatchFound = true;
      break;
    }
  }

  if (idMatchFound) break;
}

if (!idMatchFound) {
  return res.status(400).json({
    verified: false,
    message: "Voter ID not detected clearly, upload clearer image"
  });
}

  // 🔹 Extract possible names
  const possibleNames = normalizedText
    .match(/[A-Z]{4,}/g)
    ?.filter(word => word.length > 4) || [];

  const userNameParts = name.toUpperCase().split(" ");

  let totalScore = 0;

  userNameParts.forEach(part => {
    let bestScore = 0;

    for (let word of possibleNames) {
      const s = similarity(word, part);
      if (s > bestScore) bestScore = s;
    }

    console.log(`Matching ${part} → best score:`, bestScore);

    totalScore += bestScore;
  });

  // 🔥 Average similarity
  const avgScore = totalScore / userNameParts.length;

  console.log("Average Name Score:", avgScore);

  // ✅ FINAL CHECK
  if (avgScore < 0.2) {
    return res.status(400).json({
      verified: false,
      message: "Name does not match Voter ID"
    });
  }
}

    // ================= SUCCESS =================
    return res.json({
      verified: true,
      message: "Identity verified successfully"
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      verified: false,
      message: "Verification failed"
    });
  }
};