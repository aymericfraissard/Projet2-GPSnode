// gps
console.log('DEBUT');

require('dotenv').config();
const db = require('mysql2').createConnection({ 
    host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
})


const { SerialPort } = require('serialport')

async function listPort() {
    const ports = await SerialPort.list();
    console.log(ports);
}

listPort();


const port = new SerialPort({   //port com X
    path: 'COM3',
    baudRate: 4800,   // vitesse 
})

var i = 0;
var tram = "";

function Decimal(v, dir) {
    const d = Math.trunc(parseFloat(v) / 100) + (parseFloat(v) % 100) / 60;
    if (dir === 'S' || dir === 'W') {
    return -d;   // Sud ou Ouest -> -
} else {
    return d;    // Nord ou Est -> +
}
}


function identification(tram){
    console.log(tram);
    if(tram.startsWith("$GPGGA")){
        const split = tram.split(',');
        console.log("\n");

        console.log(tram);

        console.log(split);
        
        const latitude  = Decimal(split[2], split[3]);
        const longitude = Decimal(split[4], split[5]);

        console.log(latitude);
        console.log(longitude);

        db.query('INSERT INTO `Position` (latitude, longitude, trame_brute, id_avion) VALUES (?, ?, ?, 1)', 
            [latitude, longitude, tram.trim()], err => 
                console.log(err ? err.message : 'Enregistré'))

    }
}


port.on('readable', function () {
    //console.log('Data:', port.read())
    const ascii = port.read().toString();
    //console.log(ascii);
    if (ascii.includes("$") || i > 0) {
        tram += ascii;
        i++;
    }
    if (ascii.includes("\r")) {
        //console.log(tram);
        identification(tram);
        tram = "";
        i = 0;
    }
})