import React, { useState, useEffect } from "react";
import { Pie } from "react-chartjs-2";
import {
Trash2,
Download,
Moon,
Sun,
Search,
TrendingUp,
TrendingDown,
Wallet
} from "lucide-react";

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function App() {

const [transactions, setTransactions] = useState(
JSON.parse(localStorage.getItem("financeData")) || []
);

const [formData, setFormData] = useState({
name: "",
amount: "",
type: "expense",
category: "Food",
date: new Date().toISOString().split("T")[0],
});

const [darkMode, setDarkMode] = useState(false);
const [searchTerm, setSearchTerm] = useState("");

useEffect(() => {
localStorage.setItem("financeData", JSON.stringify(transactions));
}, [transactions]);

const income = transactions
.filter((t) => t.type === "income")
.reduce((acc, t) => acc + Number(t.amount), 0);

const expenses = transactions
.filter((t) => t.type === "expense")
.reduce((acc, t) => acc + Number(t.amount), 0);

const balance = income - expenses;

const handleAdd = (e) => {
e.preventDefault();


if (!formData.name || !formData.amount) return;

setTransactions([{ ...formData, id: Date.now() }, ...transactions]);

setFormData({
  name: "",
  amount: "",
  type: "expense",
  category: "Food",
  date: new Date().toISOString().split("T")[0],
});


};

const handleDelete = (id) => {
setTransactions(transactions.filter((t) => t.id !== id));
};

const exportCSV = () => {


const headers = "Date,Name,Category,Type,Amount\n";

const rows = transactions
  .map((t) => `${t.date},${t.name},${t.category},${t.type},${t.amount}`)
  .join("\n");

const blob = new Blob([headers + rows], {
  type: "text/csv"
});

const url = URL.createObjectURL(blob);

const a = document.createElement("a");
a.href = url;
a.download = "finance_report.csv";
a.click();

};

const filteredTransactions = transactions.filter((t) =>
t.name.toLowerCase().includes(searchTerm.toLowerCase())
);

const categoryTotals = {};

transactions
.filter((t) => t.type === "expense")
.forEach((t) => {
categoryTotals[t.category] =
(categoryTotals[t.category] || 0) + Number(t.amount);
});

const chartData = {
labels: Object.keys(categoryTotals),
datasets: [
{
data: Object.values(categoryTotals),
backgroundColor: [
"#6366f1",
"#f43f5e",
"#22c55e",
"#eab308",
"#a855f7",
],
},
],
};

return (
<div className={`${darkMode ? "bg-slate-900 text-white" : "bg-gray-100 text-black"} min-h-screen`}>

```
  {/* Navbar */}

  <nav className="flex justify-between items-center px-8 py-5 border-b shadow-sm">

    <h1 className="text-3xl font-bold">
      FinVue Dashboard
    </h1>

    <div className="flex gap-4">

      <button
        onClick={() => setDarkMode(!darkMode)}
        className="p-2 border rounded-lg"
      >
        {darkMode ? <Sun /> : <Moon />}
      </button>

      <button
        onClick={exportCSV}
        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg"
      >
        <Download size={18} />
        Export
      </button>

    </div>
  </nav>

  <main className="max-w-7xl mx-auto px-6 py-8">

    {/* Summary Cards */}

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">

      <Card
        title="Total Income"
        amount={income}
        icon={<TrendingUp />}
        color="text-green-500"
      />

      <Card
        title="Total Expenses"
        amount={expenses}
        icon={<TrendingDown />}
        color="text-red-500"
      />

      <Card
        title="Net Balance"
        amount={balance}
        icon={<Wallet />}
        color="text-indigo-500"
      />

    </div>

    {/* Form + Chart */}

    <div className="grid md:grid-cols-2 gap-8">

      <form
        onSubmit={handleAdd}
        className="bg-white p-6 rounded-2xl shadow space-y-4 text-black"
      >

        <h3 className="font-bold text-lg">
          Add Transaction
        </h3>

        <input
          type="text"
          placeholder="Transaction Name"
          className="w-full p-3 border rounded-lg"
          value={formData.name}
          onChange={(e) =>
            setFormData({ ...formData, name: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Amount"
          className="w-full p-3 border rounded-lg"
          value={formData.amount}
          onChange={(e) =>
            setFormData({ ...formData, amount: e.target.value })
          }
        />

        <select
          className="w-full p-3 border rounded-lg"
          value={formData.type}
          onChange={(e) =>
            setFormData({ ...formData, type: e.target.value })
          }
        >
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <button className="w-full bg-indigo-600 text-white p-3 rounded-lg font-bold">
          Add Entry
        </button>

      </form>

      {/* Chart */}

      <div className="bg-white text-black p-6 rounded-2xl shadow">

        <h3 className="font-bold mb-4">
          Expense Breakdown
        </h3>

        <Pie data={chartData} />

      </div>

    </div>

    {/* Search */}

    <div className="mt-10 flex items-center gap-3">

      <Search size={18} />

      <input
        type="text"
        placeholder="Search transaction"
        className="p-2 border rounded-lg"
        onChange={(e) =>
          setSearchTerm(e.target.value)
        }
      />

    </div>

    {/* Transaction List */}

    <div className="mt-6 bg-white text-black rounded-2xl shadow">

      {filteredTransactions.map((t) => (

        <div
          key={t.id}
          className="flex justify-between items-center p-4 border-b"
        >

          <div>

            <p className="font-bold">
              {t.name}
            </p>

            <p className="text-sm text-gray-500">
              {t.date} • {t.category}
            </p>

          </div>

          <div className="flex items-center gap-6">

            <p
              className={`font-bold ${
                t.type === "income"
                  ? "text-green-500"
                  : "text-red-500"
              }`}
            >
              {t.type === "income" ? "+" : "-"} ₹{t.amount}
            </p>

            <button
              onClick={() => handleDelete(t.id)}
            >
              <Trash2 size={18} />
            </button>

          </div>

        </div>

      ))}

    </div>

  </main>

</div>

);
}

const Card = ({ title, amount, icon, color }) => (

  <div className="bg-white text-black p-6 rounded-2xl shadow-lg w-full">


<div className="flex justify-between mb-3">

  <div className={`p-3 bg-gray-100 rounded-lg ${color}`}>
    {icon}
  </div>

</div>

<p className="text-sm text-gray-500">
  {title}
</p>

<h2 className={`text-3xl font-bold ${color}`}>
  ₹{amount}
</h2>


  </div>

);

export default App;

