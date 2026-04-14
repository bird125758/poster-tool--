import React, { useState } from "react";
import html2canvas from "html2canvas";
import "./App.css";

const createData = () => ({
  title: "活跃度排行榜",
  date: "2026.03.01 - 03.31",

  regionRank: [
    { rank: 1, list: ["输入文字"] },
    { rank: 2, list: ["输入文字"] }
  ],
  teamRank: [
    { rank: 1, list: ["输入文字"] },
    { rank: 2, list: ["输入文字"] },
    { rank: 3, list: ["输入文字"] }
  ],
  personRank: [
    { rank: 1, list: ["输入文字"] },
    { rank: 2, list: ["输入文字"] },
    { rank: 3, list: ["输入文字"] },
    { rank: 4, list: ["输入文字"] },
    { rank: 5, list: ["输入文字"] }
  ],

  showRegion: true,
  showTeam: true,
  showPerson: true
});

export default function App() {
  const [red, setRed] = useState(createData());
  const [black, setBlack] = useState(createData());

  const deepCopy = (d) => JSON.parse(JSON.stringify(d));

  const updateText = (set, data, type, r, i, val) => {
    const d = deepCopy(data);
    d[type][r].list[i] = val;
    set(d);
  };

  const updateSimple = (set, data, key, val) => {
    set({ ...data, [key]: val });
  };

  const addSame = (set, data, type, i) => {
    const d = deepCopy(data);
    d[type][i].list.push("输入文字");
    set(d);
  };

  const removeSame = (set, data, type, i) => {
    const d = deepCopy(data);

    if (d[type][i].list.length === 1) {
      d[type].splice(i, 1);
    } else {
      d[type][i].list.pop();
    }

    set(d);
  };

  const addRank = (set, data, type) => {
    const d = deepCopy(data);
    d[type].push({
      rank: d[type].length + 1,
      list: ["输入文字"]
    });
    set(d);
  };

  const toggle = (set, data, key) => {
    set({ ...data, [key]: !data[key] });
  };

  const exportImg = (id, name, isGray = false) => {
    document.body.classList.add("export-mode");

    html2canvas(document.getElementById(id), { scale: 2 }).then((canvas) => {
      const ctx = canvas.getContext("2d");

      if (isGray) {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;

        for (let i = 0; i < data.length; i += 4) {
          const gray =
            data[i] * 0.299 +
            data[i + 1] * 0.587 +
            data[i + 2] * 0.114;

          data[i] = gray;
          data[i + 1] = gray;
          data[i + 2] = gray;
        }

        ctx.putImageData(imgData, 0, 0);
      }

      const targetWidth = 750;
      const scale = targetWidth / canvas.width;
      const targetHeight = canvas.height * scale;

      const newCanvas = document.createElement("canvas");
      newCanvas.width = targetWidth;
      newCanvas.height = targetHeight;

      const newCtx = newCanvas.getContext("2d");
      newCtx.drawImage(canvas, 0, 0, targetWidth, targetHeight);

      const a = document.createElement("a");
      a.download = name;
      a.href = newCanvas.toDataURL("image/png");
      a.click();

      document.body.classList.remove("export-mode");
    });
  };

  const Section = ({ data, set, img, type, show }) => {
    if (!data[show]) return null;

    return (
      <div className="section">
        <div className="section-title">
          <img src={img} alt="" />
        </div>

        {data[type].map((item, i) => (
          <div key={i} className="rank-row">
            <img className="rank-icon" src={`/rank${item.rank}.png`} alt="" />

            <div className="names">
              {item.list.map((n, j) => (
                <div
                  key={j}
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) =>
                    updateText(set, data, type, i, j, e.target.innerText)
                  }
                  className="name"
                >
                  {n}
                </div>
              ))}
            </div>

            <div className="btns">
              <button onClick={() => addSame(set, data, type, i)}>
                并列+
              </button>
              <button onClick={() => removeSame(set, data, type, i)}>
                并列-
              </button>
            </div>
          </div>
        ))}

        <button className="add-btn" onClick={() => addRank(set, data, type)}>
          新增排名
        </button>
      </div>
    );
  };

  const Poster = ({ id, data, set, theme }) => (
    <div id={id} className={`poster ${theme}`}>
      <img src={`/${theme}-top.png`} alt="" />

      <div className="content">
        <div
          className="title"
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) =>
            updateSimple(set, data, "title", e.target.innerText)
          }
        >
          {data.title}
        </div>

        <div
          className="date"
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) =>
            updateSimple(set, data, "date", e.target.innerText)
          }
        >
          {data.date}
        </div>

        <Section data={data} set={set} img="/region.png" type="regionRank" show="showRegion" />
        <Section data={data} set={set} img="/team.png" type="teamRank" show="showTeam" />
        <Section data={data} set={set} img="/person.png" type="personRank" show="showPerson" />
      </div>

      <img src={`/${theme}-bottom.png`} alt="" />
    </div>
  );

  return (
    <div className="container">
      <div className="panel">
        <h3>红榜控制</h3>
        <button onClick={() => toggle(setRed, red, "showRegion")}>大区增减</button>
        <button onClick={() => toggle(setRed, red, "showTeam")}>团队增减</button>
        <button onClick={() => toggle(setRed, red, "showPerson")}>个人增减</button>

        <h3>黑榜控制</h3>
        <button onClick={() => toggle(setBlack, black, "showRegion")}>大区增减</button>
        <button onClick={() => toggle(setBlack, black, "showTeam")}>团队增减</button>
        <button onClick={() => toggle(setBlack, black, "showPerson")}>个人增减</button>

        <h3>导出</h3>
        <button onClick={() => exportImg("red", "红榜.png", false)}>
          导出红榜
        </button>
        <button onClick={() => exportImg("black", "黑榜.png", true)}>
          导出黑榜
        </button>
      </div>

      <Poster id="red" data={red} set={setRed} theme="red" />
      <Poster id="black" data={black} set={setBlack} theme="black" />
    </div>
  );
}