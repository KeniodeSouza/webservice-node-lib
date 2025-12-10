
window.onload = function() {

    var logText = document.getElementById('log-content').textContent.trim();

    logText =

        "[" +

        logText

        .split("\n")

        .map((line) => line.trim())

        .filter((line) => line !== "")

        .join(",") +

        "]";



    try {

        const urlParams = new URLSearchParams(window.location.search);

        const arquivo = urlParams.get('arquivo');

        const logarquivo = document.getElementById("logarquivo");

        logarquivo.innerHTML = "Visualização do log: " + arquivo.replace('.log', '').replace(/-/g, ' ');

    } catch (e) {

        console.warn("erro para pegar o params")

    }

    try {
        if(logText == null || logText.indexOf('sem conteudo') > 0){
            return;
        }

        var logs = JSON.parse(logText);



        let itemsPerPage = parseInt(document.getElementById("itemsPerPage").value);

        let currentPage = 1;

        let filteredLogs = logs;

        const totalPages = () => Math.ceil(filteredLogs.length / itemsPerPage);


        const logContentElement = document.getElementById("logContent");



        function renderTable(page) {

            document.getElementById("paginaCorrente").innerHTML = currentPage;
            document.getElementById("paginaTotal").innerHTML = totalPages();

            logContentElement.innerHTML = "";

        

            const head = document.createElement("tr");

            head.classList.add("header");

            head.innerHTML = `

                <th style="text-align: start">Documento</th>

                <th style="text-align: start; padding-right: 20px">Status</th>

                <th style="text-align: start">Mensagem</th>

                <th style="text-align: start">Hora ocorrida</th>

                <th style="text-align: start">Stack</th>`;

            logContentElement.appendChild(head);



            const start = (page - 1) * itemsPerPage;

            const end = start + itemsPerPage;

            const paginatedLogs = filteredLogs.slice(start, end);



            paginatedLogs.forEach((log) => {
                const data = new Date(log.timestamp).toLocaleString('pt-BR');

                const row = document.createElement("tr");

                row.classList.add("bodytr");

                row.innerHTML = `

                    <td>${log.context}</td>

                    <td class="${log.level}" style="padding-right: 20px">${log.level}</td>

                    <td>${log.message}</td>

                    <td style="white-space: nowrap; padding-right: 20px">${data}</td>

                    <td style="width: 100%">${log.stack?log.stack: "--"}</td>

                `;

                logContentElement.appendChild(row);

            });



            document.getElementById("prev").classList.toggle("disabled", page === 1);

            document.getElementById("next").classList.toggle("disabled", page === totalPages());

        }



        function applyFilters() {

            const statusFilter = document.getElementById("filterStatus").value;



            filteredLogs = logs.filter((log) => {

                if (statusFilter === "all") return true;

                if (statusFilter === "error" && log.level === "error" || log.level === "erro") return true;

                if (statusFilter === "info" && log.level === "info") return true;

                if (statusFilter === "warn" && log.level === "aviso") return true;

                if (statusFilter === "other" && !["erro", "info", "aviso"].includes(log.level)) return true;

                return false;

            });



            currentPage = 1;

            renderTable(currentPage);

        }



        document.getElementById("prev").addEventListener("click", function() {

            if (currentPage > 1) {

                currentPage--;

                renderTable(currentPage);

            }

        });



        document.getElementById("next").addEventListener("click", function() {

            if (currentPage < totalPages()) {

                currentPage++;

                renderTable(currentPage);

            }

        });



        document.getElementById("itemsPerPage").addEventListener("change", function() {

            itemsPerPage = parseInt(this.value);

            currentPage = 1;

            renderTable(currentPage);

        });



        document.getElementById("filterStatus").addEventListener("change", function() {

            applyFilters();

        });



        applyFilters();

    } catch (e) {

        console.error("Erro ao fazer o parse do JSON:", e);

    }

};