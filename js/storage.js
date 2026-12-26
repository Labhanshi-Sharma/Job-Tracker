// Applications ko browser ke localStorage mein save/load karta hai
const KEY = "jobtrackr_jobs";

function loadJobs() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveJobs(jobs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(jobs));
  } catch (error) {
    alert("Data save nahi ho paya. Browser storage check karo.");
  }
}
