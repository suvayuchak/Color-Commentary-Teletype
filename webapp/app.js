const ocrBtn = document.getElementById('ocrBtn');
const qrBtn = document.getElementById('qrBtn');
const stopCameraBtn = document.getElementById('stopCameraBtn');
const parseXmlBtn = document.getElementById('parseXmlBtn');
const verifyPanBtn = document.getElementById('verifyPanBtn');
const initiateKycBtn = document.getElementById('initiateKycBtn');
const initiateDigilockerBtn = document.getElementById('initiateDigilockerBtn');
const cameraPreview = document.getElementById('cameraPreview');
const cameraStatus = document.getElementById('cameraStatus');
const form = document.getElementById('bde1Form');
const xmlInput = document.getElementById('xmlInput');

let cameraStream;

const demoXml = `<Applicant>
  <AadharNumber>123412341234</AadharNumber>
  <Salutation>Mr</Salutation>
  <Gender>Male</Gender>
  <FirstName>Ravi</FirstName>
  <MiddleName>Kumar</MiddleName>
  <LastName>Singh</LastName>
  <DOB>1990-08-15</DOB>
  <PAN>ABCDE1234F</PAN>
</Applicant>`;
xmlInput.value = demoXml;

async function startCamera(source) {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false,
    });
    cameraPreview.srcObject = cameraStream;
    cameraStatus.textContent = `Camera active via ${source}. Scan QR or document now.`;
  } catch (error) {
    cameraStatus.textContent = `Unable to start camera: ${error.message}`;
  }
}

function stopCamera() {
  if (!cameraStream) return;
  cameraStream.getTracks().forEach((track) => track.stop());
  cameraPreview.srcObject = null;
  cameraStatus.textContent = 'Camera stopped.';
}

function setValue(fieldName, value) {
  const field = form.elements.namedItem(fieldName);
  if (field && value) field.value = value;
}

function parseAndAutofill(xmlText) {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

  if (xmlDoc.querySelector('parsererror')) {
    alert('Invalid XML. Please check payload.');
    return;
  }

  const get = (tag) => xmlDoc.querySelector(tag)?.textContent?.trim();

  setValue('aadhar', get('AadharNumber'));
  setValue('salutation', get('Salutation'));
  setValue('gender', get('Gender'));
  setValue('firstName', get('FirstName'));
  setValue('middleName', get('MiddleName'));
  setValue('lastName', get('LastName'));
  setValue('dob', get('DOB'));
  setValue('pan', get('PAN'));

  cameraStatus.textContent = 'XML parsed and fields autofilled successfully.';
}

function verifyPanMock() {
  const pan = form.elements.namedItem('pan').value.trim();
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
  const panStatus = document.getElementById('panStatus');
  const panNameMatch = document.getElementById('panNameMatch');
  const panDobMatch = document.getElementById('panDobMatch');

  if (!panRegex.test(pan)) {
    panStatus.textContent = 'Failed - Invalid PAN format';
    panNameMatch.textContent = 'No';
    panDobMatch.textContent = 'No';
    return;
  }

  panStatus.textContent = 'Success';
  panNameMatch.textContent = 'Yes (Mocked)';
  panDobMatch.textContent = 'Yes (Mocked)';
}

ocrBtn.addEventListener('click', () => startCamera('OCR'));
qrBtn.addEventListener('click', () => startCamera('QR Scan'));
stopCameraBtn.addEventListener('click', stopCamera);
parseXmlBtn.addEventListener('click', () => parseAndAutofill(xmlInput.value));
verifyPanBtn.addEventListener('click', verifyPanMock);

initiateKycBtn.addEventListener('click', () => alert('KYC initiation triggered (mock).'));
initiateDigilockerBtn.addEventListener('click', () => alert('Digilocker initiation triggered (mock).'));
