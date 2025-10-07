
let allCoasters = [];//variable global para guardar la lista de coasters y que la puedan usar otras funciones fuera de la funcion que la ha guardado

//Traer atracciones

let btnShowCoasters=document.getElementById('btnShowCoasters');
let btnShowFlats=document.getElementById('btnShowFlats');
let btnShowAquas=document.getElementById('btnShowAquas');
let btnShowFerias=document.getElementById('btnShowFerias');
let board = document.getElementById('board');
let filters = document.getElementById('filters');

btnShowCoasters.addEventListener("click",()=> fetchCoasters("coaster"));
btnShowFlats.addEventListener("click",()=> fetchCoasters("flat"));
btnShowAquas.addEventListener("click",()=> fetchCoasters("aqua"));
btnShowFerias.addEventListener("click",()=> fetchCoasters("feria"));

async function fetchCoasters(tipo){
  let url = "controller.php?tipoCredit="+tipo;
  try{
    let response = await fetch(url);
    const result = await response.json();
    if(!result.success){
      alert("Error"+(result.message||'datos no encontrados'));
      return;
    }
    result.data.sort((a,b)=>a.ranking - b.ranking);
    allCoasters = result.data; // guardamos globalmente
    renderCoasters(allCoasters);
    renderFilters(allCoasters);
  }
  catch(err){
    alert("error en la red");
    console.error("Error en fetchCoasters:", err);
  }
};

//funcion para crear los filtros, con las coasters que han venido de la api, correspondientes al boton que se pulso para llamar a la api
//asi por muchas veces que renderice las tarjetas, porque estoy aplicando los filtros, los filtros cargaran todos los datos y ya no cambiaran

function renderFilters(coasters){
  filters.innerHTML="";

//crear filtros
let filtersContainer=document.createElement('div');
filtersContainer.id="filtersContainer";
filtersContainer.className = "mt-3 mb-3 d-flex gap-2 align-items-center";
filters.appendChild(filtersContainer);

  filtersContainer.innerHTML = `
    <select id="filterParque" class="form-select form-select-sm"><option value="">Todos los parques</option></select>
    <select id="filterPais" class="form-select form-select-sm"><option value="">Todos los paises</option></select>
    <select id="filterFabricante" class="form-select form-select-sm"><option value="">Todos los fabricantes</option></select>
    <select id="filterModelo" class="form-select form-select-sm"><option value="">Todos los modelos</option></select>
  `;

  const filterParque = document.getElementById('filterParque');
  const filterPais = document.getElementById('filterPais');
  const filterFabricante = document.getElementById('filterFabricante');
  const filterModelo = document.getElementById('filterModelo');

  const uniqueValues = (arr, key) => [...new Set(arr.map(c => c[key]))].sort(); //funcion para sacar valores unicos, pasandole como entrada una array (coasters) y una key (el atributo del que sacaremos valores)

  const fillSelect = (filtro, values, defaultText) =>{
    filtro.innerHTML = `<option value="">${defaultText}</option>`;
    values.forEach(v=>filtro.innerHTML += `<option value="${v}">${v}</option>`);
  } //funcion que pasandole el filtro y los values (que los values saldran de unqueValues) carga todos los values en el filtro

  fillSelect(filterParque,uniqueValues(coasters,'parque'),'Parque');
  fillSelect(filterPais,uniqueValues(coasters,'pais'),'Pais');
  fillSelect(filterFabricante,uniqueValues(coasters,'fabricante'),'Fabricante');
  fillSelect(filterModelo,uniqueValues(coasters,'modelo'),'Modelo'); //llamo a la funcion con cada uno de los filtros, metiendole los datos que vienen de coasters, array que hemos cargado con todas las coasters, sacando los valores unicos

  filterParque.addEventListener('change', applyFilters);
  filterPais.addEventListener('change', applyFilters);
  filterFabricante.addEventListener('change', applyFilters);
  filterModelo.addEventListener('change', applyFilters);
}

    //usar los filtros

  function applyFilters(){
    const parque = filterParque.value;
    const pais = filterPais.value;
    const fabricante = filterFabricante.value;
    const modelo = filterModelo.value;

    const filtered = allCoasters.filter(c =>
      (parque === "" || c.parque === parque) &&
      (pais === "" || c.pais === pais) &&
      (fabricante === "" || c.fabricante === fabricante) &&
      (modelo === "" || c.modelo === modelo)
    );

    filtered.sort((a,b)=>a.ranking - b.ranking);

    renderCoasters(filtered);
  }


//Funcion para mostrar atracciones (llamado desde Traer atracciones con la lista correspondiente al boton pulsado), o llamado desde los filtros con la lista correspondiente al filtrado que se haya hecho

function renderCoasters(coasters){
  board.innerHTML="";

  if(coasters.length===0){
    board.innerHTML='<p>No hay datos</p>'
    return
  }

  //crear cabecera
  let numResults=coasters.length
  let titulo=document.createElement("h2")
  titulo.innerHTML=`${coasters[0].tipoCredit} (${numResults})`;
  titulo.className="mt-2 mb-2 col-12"
  board.appendChild(titulo);

  //crear contenido
  coasters.forEach((c)=>{
    
    let card = document.createElement("div");
    card.className = 'card tarjeta-coaster text-dark bg-info'

    let imgSrc = c.imagen.replace(/\\/g, '/');

    card.innerHTML=`
    <img src="${imgSrc}" alt="imagen" class="card-img-top">
    <div class="card-body">
      <h5 class='card-title'>${c.nombre}</h5>
      <p class="card-text"><strong>Intensidad:</strong><span class="intensidad">${c.intensidad}</span> <strong>Diversion:</strong><span class="diversion">${c.diversion}</span> <strong>Total:</strong>${Number(c.intensidad)+Number(c.diversion)}
      <br><strong>Ranking:</strong><span class="ranking-text">${c.ranking}</span></p>
      <small>${c.parque}-${c.pais}</small><br>
      <small>${c.fabricante}-${c.modelo}</small>
    </div>
    `;
  board.appendChild(card);
  });
}