import { useState } from "react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import logo from "./logo.png";

function App() {

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [students, setStudents] = useState([]);
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [hallCount, setHallCount] = useState(2);
  const [allHalls, setAllHalls] = useState([]);

  const [searchName, setSearchName] = useState("");
  const [result, setResult] = useState("");

  const handleLogin = () => {
    if (username === "admin" && password === "1234") {
      setIsLoggedIn(true);
    } else {
      alert("Invalid login");
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target.result);
      const workbook = XLSX.read(data, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      setStudents(XLSX.utils.sheet_to_json(sheet));
    };

    reader.readAsArrayBuffer(file);
  };

  const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);

  const generateSeating = () => {

    let list = shuffle([...students]);

    const sets = ["A", "B", "C"];
    list = list.map((s, i) => ({
      ...s,
      Set: sets[i % sets.length]
    }));

    let perHall = Math.ceil(list.length / hallCount);
    let halls = [];

    for (let h = 0; h < hallCount; h++) {

      let hallStudents = list.slice(h * perHall, (h + 1) * perHall);
      let seats = [];

      for (let i = 0; i < rows * cols * 2 && i < hallStudents.length; i += 2) {

        let s1 = hallStudents[i];
        let s2 = hallStudents[i + 1];

        if (s2 && s1.Subject === s2.Subject && s1.Set === s2.Set) {
          for (let j = i + 2; j < hallStudents.length; j++) {
            if (!(hallStudents[j].Subject === s1.Subject && hallStudents[j].Set === s1.Set)) {
              [hallStudents[i + 1], hallStudents[j]] = [hallStudents[j], hallStudents[i + 1]];
              s2 = hallStudents[i + 1];
              break;
            }
          }
        }

        seats.push([
          s1 ? `${s1.Name} (${s1.Subject} - ${s1.Set})` : "",
          s2 ? `${s2.Name} (${s2.Subject} - ${s2.Set})` : ""
        ]);
      }

      halls.push(seats);
    }

    setAllHalls(halls);
  };

  const downloadHallPDF = (hall, index) => {
    const doc = new jsPDF();

    doc.addImage(logo, "PNG", 80, 5, 40, 40);
    doc.text(`Hall ${index + 1}`, 20, 60);

    hall.forEach((b, i) => {
      doc.text(`H${index + 1}-A${i + 1}`, 20, 80 + i * 10);
      doc.text(b[0] || "", 60, 80 + i * 10);
      doc.text(b[1] || "", 120, 80 + i * 10);
    });

    doc.save(`Hall_${index + 1}.pdf`);
  };

  const searchStudent = () => {
    for (let h = 0; h < allHalls.length; h++) {
      for (let b = 0; b < allHalls[h].length; b++) {
        let bench = allHalls[h][b];
        if (bench[0]?.includes(searchName) || bench[1]?.includes(searchName)) {
          setResult(`Hall ${h + 1}, Seat A${b + 1}`);
          return;
        }
      }
    }
    setResult("Not found");
  };

  const resetAll = () => {
    setStudents([]);
    setAllHalls([]);
    setResult("");
  };

  if (!isLoggedIn) {
    return (
      <div style={{
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(to right, #667eea, #764ba2)"
      }}>
        <div style={{ background: "white", padding: "40px", borderRadius: "15px", textAlign: "center" }}>
          <img src={logo} alt="logo" style={{ width: "90px", borderRadius: "50%" }} />
          <h2>Admin Login</h2>
          <input placeholder="Username" onChange={(e) => setUsername(e.target.value)} /><br /><br />
          <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} /><br /><br />
          <button onClick={handleLogin}>Login</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>

      {/* WATERMARK */}
      <div style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundImage: `url(${logo})`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundSize: "400px",
        opacity: 0.05,
        zIndex: -1
      }}></div>

      <h1>
        <img src={logo} alt="logo" style={{ width: "40px" }} />
        Exam Seating System
      </h1>

      {/* 🔥 COLOR DASHBOARD */}
      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: "20px",
        marginBottom: "30px",
        flexWrap: "wrap"
      }}>

        <div style={{
          background: "linear-gradient(135deg, #667eea, #764ba2)",
          color: "white",
          padding: "20px",
          borderRadius: "15px",
          width: "180px"
        }}>
          <h3>Total Students</h3>
          <h2>{students.length}</h2>
        </div>

        <div style={{
          background: "linear-gradient(135deg, #f7971e, #ffd200)",
          color: "white",
          padding: "20px",
          borderRadius: "15px",
          width: "180px"
        }}>
          <h3>Total Halls</h3>
          <h2>{hallCount}</h2>
        </div>

        <div style={{
          background: "linear-gradient(135deg, #00c6ff, #0072ff)",
          color: "white",
          padding: "20px",
          borderRadius: "15px",
          width: "180px"
        }}>
          <h3>Total Seats</h3>
          <h2>{rows * cols}</h2>
        </div>

      </div>

      <input type="file" onChange={handleFileUpload} />
      <br /><br />

      <input type="number" placeholder="Rows" onChange={(e) => setRows(e.target.value)} />
      <input type="number" placeholder="Cols" onChange={(e) => setCols(e.target.value)} />
      <input type="number" placeholder="Halls" onChange={(e) => setHallCount(e.target.value)} />

      <br /><br />

      <button onClick={generateSeating}>Generate</button>
      <button onClick={resetAll}>Reset</button>

      <br /><br />

      <input placeholder="Search student" onChange={(e) => setSearchName(e.target.value)} />
      <button onClick={searchStudent}>Search</button>
      <p>{result}</p>

      {allHalls.map((hall, hIndex) => (
        <div key={hIndex}>
          <h2>Hall {hIndex + 1}</h2>
          <button onClick={() => downloadHallPDF(hall, hIndex)}>Download PDF</button>

          <div style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, 150px)`,
            gap: "10px",
            justifyContent: "center"
          }}>

            {hall.map((bench, index) => (
              <div key={index} style={{ border: "1px solid black", padding: "10px" }}>
                <b>H{hIndex + 1}-A{index + 1}</b>
                <p>{bench[0]}</p>
                <p>{bench[1]}</p>
              </div>
            ))}

          </div>
        </div>
      ))}

    </div>
  );
}

export default App;
