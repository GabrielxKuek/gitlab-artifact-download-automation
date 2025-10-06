import fs from "fs";

// ====== CONFIG ======
// const GITLAB_URL = "https://gitlab.com";        // GitLab instance
// const PROJECT_ID = "74945357";                  // Replace with numeric project ID
// const BRANCH = "main";                          // Branch name
// const JOB_NAME = "empty_job";                       // Job that produces the artifact
// const OUTPUT_FILE = "artifacts-chat.txt";
// const ACCESS_TOKEN = "glpat-npmw94WRo4I5D8x3corulW86MQp1OmlhMG4xCw.01.120sh4x8m";  // Your Personal Access Token

// ====== CONFIG ======
const GITLAB_URL = "https://gitlab.com";        // GitLab instance
const PROJECT_ID = "74945357";                  // Replace with numeric project ID
const ARTIFACT_PATH = "archive";           // File inside artifact archive
const BRANCH = "main";                          // Branch name
const JOB_NAME = "empty_job";                       // Job that produces the artifact
const OUTPUT_FILE = "you didnt have to cut me off.txt";             // Where to save the file
const ACCESS_TOKEN = "glpat-nGNE4hjg0WK4T5ZF1wJsT286MQp1OmYwNzJkCw.01.120nzpsai";  // Your Personal Access Token

// ====== SCRIPT ======
// async function downloadArtifacts() {
//   const url = `${GITLAB_URL}/api/v4/projects/${PROJECT_ID}/jobs/artifacts/${BRANCH}/download?job=${JOB_NAME}`;
  
//   const response = await fetch(url, {
//     headers: {
//       "PRIVATE-TOKEN": ACCESS_TOKEN
//     }
//   });

//   if (!response.ok) {
//     console.error(`Failed to download: ${response.status} - ${response.statusText}`);
//     const errorText = await response.text();
//     console.error(errorText);
//     return;
//   }

//   const buffer = Buffer.from(await response.arrayBuffer());
//   fs.writeFileSync(OUTPUT_FILE, buffer);
//   console.log(`Artifacts downloaded to ${OUTPUT_FILE}`);
// }

// downloadArtifacts().catch(err => console.error("❌ Error:", err));

// ====== CONFIG ======
// const GITLAB_URL = "https://gitlab.com";        // GitLab instance
// const PROJECT_ID = "74945357";                  // Numeric project ID
// const BRANCH = "main";                          // Branch name (ref)
// const JOB_NAME = "empty_job";                   // Job name that produces the artifact
// const ARTIFACT_PATH = "artifact.txt";           // Path of file inside artifacts
// const OUTPUT_FILE = "artifact.txt";             // Local file destination
// const ACCESS_TOKEN = "glpat-xxxxxxxxxxxxxxxx";  // Your Personal Access Token

// ====== SCRIPT ======
async function downloadArtifactFile() {
  const url = `${GITLAB_URL}/api/v4/projects/${PROJECT_ID}/jobs/artifacts/${BRANCH}/raw/${ARTIFACT_PATH}?job=${JOB_NAME}`;
  
  console.log(`Downloading ${ARTIFACT_PATH} from job "${JOB_NAME}" on branch "${BRANCH}"`);

  const response = await fetch(url, {
    headers: {
      "PRIVATE-TOKEN": ACCESS_TOKEN
    }
  });

  if (!response.ok) {
    console.error(`❌ Failed: ${response.status} - ${response.statusText}`);
    const errorText = await response.text();
    console.error(errorText);
    return;
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(OUTPUT_FILE, buffer);
  console.log(`Saved to ${OUTPUT_FILE}`);
}

downloadArtifactFile().catch(err => console.error("Error:", err));

