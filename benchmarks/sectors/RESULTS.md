# Sydra sector benchmarks — Sydra vs Python vs Node.js

- Date: 2026-12-26 16:40 UTC
- Machine: x86_64 / Linux 7.0.0-58-generic — AMD EPYC 9D25 126-Core Processor
- Versions: Python Python 3.12.3, Node v24.22.1, Dart not installed on this machine (not measured), gcc (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0, Sydra 0.1.0
- Method: 1 warmup + 5 measured runs, median wall time incl. process startup; outputs verified identical. Sources in this folder (`.syd` / `.py` / `.js`).
- Sydra interpreted = `python3 ../sydra.py run <file>.syd`; Sydra compiled = native executable from `sydra compile`.

| Sector | Sydra interpreted | Sydra compiled | Python | Node.js | Output identical |
|---|---|---|---|---|---|
| Startup / hello | 0.222s | 0.003s | 0.043s | 0.092s | yes |
| Loop sum | 0.521s | 0.381s | 0.614s | 0.117s | yes |
| Fibonacci recursion | 11.977s | 0.023s | 0.075s | 0.097s | yes |
| String building | 0.188s | 0.009s | 0.337s | 0.058s | yes |
| List / array ops | 6.029s | 0.212s | 0.299s | 0.160s | yes |
| Dictionary / map ops | 1.406s | 0.156s | 0.062s | 0.161s | yes |
| Objects + method calls | 6.443s | 0.120s | 0.129s | 0.171s | yes |
| Sorting (selection sort) | 0.530s | 0.295s | 1.025s | 0.201s | yes |

## Raw runs (seconds)

- 00_startup: sydra_interpreted [0.2046, 0.2998, 0.3578, 0.222, 0.217] | sydra_compiled [0.0032, 0.0012, 0.0026, 0.0027, 0.0025] | python [0.0187, 0.0556, 0.0429, 0.0196, 0.0479] | node [0.0557, 0.0872, 0.0918, 0.1644, 0.1028] | output: 'hello'
- 01_loop_sum: sydra_interpreted [0.5212, 0.4997, 0.5748, 0.4994, 0.5769] | sydra_compiled [0.362, 0.3378, 0.3814, 0.5135, 0.3808] | python [0.6135, 0.6087, 0.6766, 0.6312, 0.5832] | node [0.1168, 0.1008, 0.104, 0.1175, 0.1809] | output: '12500002500000'
- 02_fib_recursive: sydra_interpreted [10.0171, 9.3373, 11.9773, 13.0936, 12.7716] | sydra_compiled [0.0443, 0.0229, 0.0232, 0.0478, 0.0231] | python [0.0509, 0.075, 0.0821, 0.0508, 0.0784] | node [0.1044, 0.0966, 0.0973, 0.0966, 0.0925] | output: '317811'
- 03_string_building: sydra_interpreted [0.1806, 0.1902, 0.201, 0.1875, 0.1843] | sydra_compiled [0.0084, 0.0086, 0.0095, 0.0101, 0.008] | python [0.3745, 0.346, 0.3368, 0.2563, 0.2572] | node [0.0589, 0.0582, 0.0572, 0.0606, 0.0552] | output: '150000'
- 04_list_ops: sydra_interpreted [5.8426, 5.7874, 6.0288, 9.2587, 10.124] | sydra_compiled [0.206, 0.2986, 0.2205, 0.2122, 0.1798] | python [0.2998, 0.2993, 0.3265, 0.2864, 0.297] | node [0.1598, 0.1322, 0.213, 0.2621, 0.1369] | output: '499500000\n1000000'
- 05_dict_ops: sydra_interpreted [1.4851, 1.4058, 1.4552, 1.2351, 1.2872] | sydra_compiled [0.1856, 0.1683, 0.1423, 0.1557, 0.0947] | python [0.0641, 0.0391, 0.0619, 0.0366, 0.0961] | node [0.225, 0.1242, 0.1716, 0.1186, 0.1612] | output: '749850000\n5000'
- 06_oop_objects: sydra_interpreted [6.4, 5.8301, 6.908, 8.4824, 6.4432] | sydra_compiled [0.1098, 0.1197, 0.1828, 0.1913, 0.1126] | python [0.1289, 0.129, 0.1621, 0.1283, 0.2008] | node [0.1101, 0.1191, 0.1711, 0.1952, 0.2494] | output: '45000150000'
- 07_sorting: sydra_interpreted [0.5299, 0.5047, 0.5575, 0.5297, 0.5616] | sydra_compiled [0.2819, 0.2211, 0.2972, 0.2952, 0.4895] | python [0.6897, 1.025, 1.2713, 1.0174, 1.4192] | node [0.1989, 0.2839, 0.3168, 0.2014, 0.1883] | output: '2370\n52370\n99245'

## Reproduce

```
cd ~/workspace/sydra/benchmarks
python3 run_sectors.py
```
