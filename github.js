const GITHUB_USERNAME = "YOUR_GITHUB_USERNAME"; // استبدل باسم المستخدم الخاص بك
const MAX_REPOS = 12;

const projectsGrid = document.getElementById("projects-grid");
const skillsGrid = document.getElementById("skills-grid");

function createElement(tag, className, textContent) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (textContent !== undefined) el.textContent = textContent;
  return el;
}

function renderLoading() {
  if (projectsGrid) projectsGrid.innerHTML = "<p>جاري تحميل المشاريع...</p>";
  if (skillsGrid) skillsGrid.innerHTML = "<p>جاري تحميل المهارات...</p>";
}

function renderError(message) {
  if (projectsGrid) projectsGrid.innerHTML = `<p class="error">${message}</p>`;
  if (skillsGrid) skillsGrid.innerHTML = `<p class="error">${message}</p>`;
}

function renderSkills(repos) {
  if (!skillsGrid) return;

  const languageCounts = new Map();
  for (const repo of repos) {
    if (!repo.language) continue;
    languageCounts.set(repo.language, (languageCounts.get(repo.language) || 0) + 1);
  }

  const sortedSkills = [...languageCounts.entries()].sort((a, b) => b[1] - a[1]);
  skillsGrid.innerHTML = "";

  if (sortedSkills.length === 0) {
    skillsGrid.innerHTML = "<p>لا توجد لغات مسجلة في المستودعات.</p>";
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const [lang, count] of sortedSkills) {
    const badge = createElement("div", "skill-card");
    badge.appendChild(createElement("span", "skill-name", lang));
    badge.appendChild(createElement("span", "skill-count", `${count}`));
    fragment.appendChild(badge);
  }
  skillsGrid.appendChild(fragment);
}

function renderProjects(repos) {
  if (!projectsGrid) return;

  const filtered = repos
    .filter((repo) => !repo.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, MAX_REPOS);

  projectsGrid.innerHTML = "";

  if (filtered.length === 0) {
    projectsGrid.innerHTML = "<p>لا توجد مشاريع لعرضها.</p>";
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const repo of filtered) {
    const card = createElement("article", "project-card");

    const title = createElement("h3", "project-title");
    const link = createElement("a", null, repo.name);
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    title.appendChild(link);

    const desc = createElement(
      "p",
      "project-desc",
      repo.description || "بدون وصف."
    );

    const meta = createElement("div", "project-meta");
    if (repo.language) {
      meta.appendChild(createElement("span", "project-lang", repo.language));
    }
    meta.appendChild(createElement("span", "project-stars", `★ ${repo.stargazers_count}`));

    if (repo.homepage) {
      const demo = createElement("a", "project-demo", "معاينة");
      demo.href = repo.homepage;
      demo.target = "_blank";
      demo.rel = "noopener noreferrer";
      meta.appendChild(demo);
    }

    card.append(title, desc, meta);
    fragment.appendChild(card);
  }
  projectsGrid.appendChild(fragment);
}

async function loadGitHubData() {
  renderLoading();

  try {
    const url = `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?per_page=100&type=owner`;
    const response = await fetch(url, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error("تم تجاوز حد طلبات GitHub API المؤقت. حاول لاحقاً.");
      }
      if (response.status === 404) {
        throw new Error("لم يتم العثور على اسم المستخدم في GitHub.");
      }
      throw new Error(`فشل الجلب (${response.status}).`);
    }

    const repos = await response.json();
    renderSkills(repos);
    renderProjects(repos);
  } catch (err) {
    renderError(err.message || "حدث خطأ أثناء جلب البيانات.");
  }
}

document.addEventListener("DOMContentLoaded", loadGitHubData);
