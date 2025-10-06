import fs from "fs";

// ====== CONFIG ======
// perform check on these repos:
const REPOS = [
    'projector'
]


const GITLAB_URL = "https://gitlab.com";        // GitLab instance
const PROJECT_ID = "74945357";                  // Replace with numeric project ID
const ARTIFACT_PATH = "reports/dependency-check-report.html";           // reports/[repo-name]-dependency-check-report.html(.json/.xml/.csv)
// reports/[repo-name]-dependency-check-junit.xml
const BRANCH = "master";
const JOB_NAME = "dependency-check";
const OUTPUT_FILE = "output/file.zip";             // Where to save the file
const ACCESS_TOKEN = "glpat-_jnspkVDXLDib4CT77LBGG86MQp1OmlhMWd2Cw.01.1211fxos6";

// ====== SCRIPT ======
async function downloadArtifactFile(gitlab_url, project_id, branch, artifact_path, job_name) {
  const url = `${GITLAB_URL}/api/v4/projects/${PROJECT_ID}/jobs/artifacts/${BRANCH}/raw/${ARTIFACT_PATH}?job=${JOB_NAME}`;
  
  console.log(`Downloading ${ARTIFACT_PATH} from job "${JOB_NAME}" on branch "${BRANCH}"`);

  const response = await fetch(url, {
    headers: {
      "PRIVATE-TOKEN": ACCESS_TOKEN
    }
  });

  if (!response.ok) {
    console.error(`Failed: ${response.status} - ${response.statusText}`);
    const errorText = await response.text();
    console.error(errorText);
    return;
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(OUTPUT_FILE, buffer);
  console.log(`Saved to ${OUTPUT_FILE}`);
}

// downloadArtifactFile().catch(err => console.error("Error:", err));
const sACCESS_TOKEN = "glpat-nGNE4hjg0WK4T5ZF1wJsT286MQp1OmYwNzJkCw.01.120nzpsai";  // Your Personal Access Token

let boa = "https://gitlab.com/api/v4/projects/" + PROJECT_ID
const boaResponse = await fetch(boa, {
    headers: {
      "PRIVATE-TOKEN": sACCESS_TOKEN
    }
  });

//   console.log(await boaResponse.json())

let zboa = "https://gitlab.com/api/v4/projects/test-artifact-group%2Fapp%2Fapp2%2Fprojector"
const zboaResponse = await fetch(zboa, {
    headers: {
      "PRIVATE-TOKEN": sACCESS_TOKEN
    }
  });

let james = await zboaResponse.json()
console.log(james.id)

  // id: 513
  // id: 500