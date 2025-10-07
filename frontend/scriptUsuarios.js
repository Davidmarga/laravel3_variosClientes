
async function guardarCoaster(selectedId) {
  try{
    let response = await fetch (`http://localhost:8000/api/coasters/user/saveCoaster/${selectedId}`,{
      method: "GET",
      headers:{
        "Content-Type":"application/json",
        "Authorization":`Bearer ${token}`
      },
    });
    if (response.ok){
      let result = await response.json();
      alert(result.message); // el mensaje puede ser guardada correctamente o esta coaster ya existe, depende del backend
      selectorCoaster.value="";
      coasterSeleccionada.innerHTML="";
    }else{
      let error = await response.json();
      alert("Error al guardar:" + (error.message));
    }
    }catch(err){
      alert("Error al conectar al servidor" + (err.message));
      console.error(err);
  }
  location.reload();
}


//esta funcion de arriba tiene que quedar fuera de displayUsuario porque se la llama desde un boton del html, tiene que ser global para eso, y si esta dentro de una funcion, no se puede
// pongo esta funcion para que todo esto cargue si es usuario, asi no realentizo cargando esto si el usuario es admin

function displayUsuario(){

contentUser.removeAttribute('hidden');

let btnShowCoastersUser=document.getElementById('btnShowCoastersUser');
let btnShowFlatsUser=document.getElementById('btnShowFlatsUser');
let btnShowAquasUser=document.getElementById('btnShowAquasUser');
let btnShowFeriasUser=document.getElementById('btnShowFeriasUser');
let boardUser = document.getElementById('boardUser');
let filtersUser = document.getElementById('filtersUser');

let allCoastersUser=[];

  const savedToken = localStorage.getItem('token');
  if(!savedToken){
    console.warn("Error en el inicio de sesion");
    return;
  }
  token=savedToken;
  console.log("token cargado correctamente");
  console.log("Llamando a cargarCoastersUsuario...");
  cargarCoastersUsuario();

//funcion para cargar todas las coasters de la bbdd y ponerlas en el select
async function cargarCoastersUsuario(){

  try{
    let response = await fetch("http://localhost:8000/api/coasters/user/getall",{
      method:"GET",
      headers:{
        "Content-Type":"application/json",
        "Authorization":`Bearer ${token}`
      }
    });

    if (!response.ok){
      let error = await response.json();
      alert("error:" + error.message);
      return;
    }
    let coastersSelect = await response.json(); 
    console.log(coastersSelect);
    renderSelect(coastersSelect);

  }catch(err){
    alert("Error en la red:" + err.message);
  }
}

let selectorCoaster=document.getElementById("selectorCoaster");
let coasterSeleccionada=document.getElementById('coasterSeleccionada');

function renderSelect(coasterList){
  
  selectorCoaster.innerHTML=`
  <option value = "">Seleccionar coaster</option>`
  coasterList.forEach(c=>{
    selectorCoaster.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
    });

selectorCoaster.addEventListener('change',function(){
    let selectedId=this.value;
    let selectedName = this.options[this.selectedIndex].text;

    if (selectedId){
    coasterSeleccionada.innerHTML=`<p>Vas a guardar ${selectedName}</p>
    <button onclick = guardarCoaster(${selectedId})>Guardar</button>`;
    }else{
      coasterSeleccionada.innerHTML="";
    }

});

}

btnShowCoastersUser.addEventListener("click",()=> fetchCoastersUser("coaster"));
btnShowFlatsUser.addEventListener("click",()=> fetchCoastersUser("flat"));
btnShowAquasUser.addEventListener("click",()=> fetchCoastersUser("aqua"));
btnShowFeriasUser.addEventListener("click",()=> fetchCoastersUser("feria"));

//aclaracion, a esta funcion se le puede llamar dentro de displayUsuario, aunque la llame un boton del html, porque este boton esta definido dentro de la funcion, y esta con un event listener, por lo que el ambito del boton y de la llamada es de dentro de la funcion, asi que bien... no se podria llamar, si estuviera en el html con un onclick, que entonces el ambito es global
async function fetchCoastersUser(tipo){
  let url = "http://localhost:8000/api/coasters/user?tipoCredit="+tipo;
  try{
    let response = await fetch (url,{
      headers:{
        "Authorization":`Bearer ${token}`,
        "Accept":"application/json"
      }
    });

    if(!response.ok){
      let error = await response.json();
      alert("Error"+(error.message));
      return;
    }
    let coasters = await response.json();
    coasters.sort((a,b)=> a.ranking - b.ranking);
    allCoastersUser=coasters;
    renderCoastersUser(allCoastersUser);
    renderFiltersUser(allCoastersUser);
  }catch(err){
    alert("error en la red");
  }
};

function renderFiltersUser(coasters){
  filtersUser.innerHTML="";

//crear filtros
let filtersContainer=document.createElement('div');
filtersContainer.id="filtersContainer";
filtersContainer.className = "mt-3 mb-3 d-flex gap-2 align-items-center";
filtersUser.appendChild(filtersContainer);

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

  filterParque.addEventListener('change', applyFiltersUser);
  filterPais.addEventListener('change', applyFiltersUser);
  filterFabricante.addEventListener('change', applyFiltersUser);
  filterModelo.addEventListener('change', applyFiltersUser);
}

    //usar los filtros

  function applyFiltersUser(){
    const parque = filterParque.value;
    const pais = filterPais.value;
    const fabricante = filterFabricante.value;
    const modelo = filterModelo.value;

    const filtered = allCoastersUser.filter(c =>
      (parque === "" || c.parque === parque) &&
      (pais === "" || c.pais === pais) &&
      (fabricante === "" || c.fabricante === fabricante) &&
      (modelo === "" || c.modelo === modelo)
    );

    filtered.sort((a,b)=>a.ranking - b.ranking);

    renderCoastersUser(filtered);
  }

//Funcion para mostrar atracciones (llamado desde Traer atracciones con la lista correspondiente al boton pulsado), o llamado desde los filtros con la lista correspondiente al filtrado que se haya hecho

function renderCoastersUser(coasters){
  boardUser.innerHTML="";

  if(coasters.length===0){
    boardUser.innerHTML='<p>No hay datos</p>'
    return
  }

  //crear cabecera
  let numResults=coasters.length
  let titulo=document.createElement("h2")
  titulo.innerHTML=`${coasters[0].tipoCredit} (${numResults})`;
  titulo.className="mt-2 mb-2 col-12"
  boardUser.appendChild(titulo);

  //crear contenido
  coasters.forEach((c, index)=>{
    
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

  boardUser.appendChild(card);
  });
}
}