import connectBD from '../config/database'

const mainpage =  () => {
  connectBD();
    return(
      <div>test</div>
    );
}

export default mainpage;