let currentSymbol = "btcusdt";
let socket;

let maxPrice = 0;
let minPrice = Number.MAX_VALUE;
let anomalyCount = 0;
let previousPrice = null;

const labels = [];
const prices = [];

const ctx = document.getElementById("cryptoChart");

const chart = new Chart(ctx,{
    type:"line",
    data:{
        labels:labels,
        datasets:[{
            label:"Canlı Fiyat",
            data:prices,
            borderColor:"#2563eb",
            backgroundColor:"rgba(37,99,235,.2)",
            fill:true,
            tension:.4
        }]
    },
    options:{
        responsive:true,
        animation:false
    }
});

const ids={
    btcusdt:"btcPrice",
    ethusdt:"ethPrice",
    solusdt:"solPrice",
    xrpusdt:"xrpPrice"
};

function start(symbol){

    if(socket) socket.close();

    socket=new WebSocket(`wss://stream.binance.com:9443/ws/${symbol}@trade`);

    socket.onmessage=e=>{

        const data=JSON.parse(e.data);

        const price=parseFloat(data.p);

        document.getElementById(ids[symbol]).innerText="$"+price.toLocaleString();

        labels.push(new Date().toLocaleTimeString());
        prices.push(price);

        if(labels.length>60){
            labels.shift();
            prices.shift();
        }

        chart.update("none");

        if(price>maxPrice) maxPrice=price;
        if(price<minPrice) minPrice=price;

        document.getElementById("maxPrice").innerText=maxPrice.toFixed(2);
        document.getElementById("minPrice").innerText=minPrice.toFixed(2);

        if(previousPrice){

            let diff=((price-previousPrice)/previousPrice)*100;

            if(Math.abs(diff)>0.15){

                anomalyCount++;

                document.getElementById("anomalyCount").innerText=anomalyCount;

                document.getElementById("anomalyTable").insertAdjacentHTML(
                    "afterbegin",
                    `<tr>
                        <td>${new Date().toLocaleTimeString()}</td>
                        <td>${symbol.toUpperCase()}</td>
                        <td>${diff.toFixed(3)}%</td>
                    </tr>`
                );

            }

        }

        previousPrice=price;

        const last=document.getElementById("lastUpdate");
        if(last) last.innerText=new Date().toLocaleTimeString();

    };

}

document.getElementById("coinSelector").addEventListener("change",function(){

    currentSymbol=this.value;

    labels.length=0;
    prices.length=0;

    chart.update();

    document.getElementById("selectedCoin").innerText=this.options[this.selectedIndex].text;

    start(currentSymbol);

});

start(currentSymbol);

/* Diğer coin kartlarını güncelle */

["ethusdt","solusdt","xrpusdt"].forEach(symbol=>{

    const ws=new WebSocket(`wss://stream.binance.com:9443/ws/${symbol}@trade`);

    ws.onmessage=e=>{

        const data=JSON.parse(e.data);

        document.getElementById(ids[symbol]).innerText="$"+parseFloat(data.p).toLocaleString();

    };

});